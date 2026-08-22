"""
AEGIS Authentication & Session Management
Password hashing with argon2, session tokens, RBAC.
"""
import hashlib
import secrets
import time
from datetime import datetime, timedelta
from functools import wraps

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, InvalidHashError
from sqlalchemy.orm import Session

from models.database import User, UserSession, AuditLog, get_db

ph = PasswordHasher(
    time_cost=3,
    memory_cost=65536,
    parallelism=4,
    hash_len=32,
    salt_len=16,
)

# Role hierarchy
ROLES = {
    "USER": ["view_events", "run_analysis", "view_results"],
    "ANALYST": ["view_events", "run_analysis", "view_results",
                "manage_analyses", "inspect_data", "manage_datasets"],
    "ADMIN": ["view_events", "run_analysis", "view_results",
              "manage_analyses", "inspect_data", "manage_datasets",
              "manage_users", "manage_permissions", "manage_system",
              "view_security_logs", "view_audit_logs"],
}

ROLE_HIERARCHY = {"USER": 0, "ANALYST": 1, "ADMIN": 2}


def hash_password(password: str) -> str:
    return ph.hash(password)


def verify_password(stored_hash: str, password: str) -> bool:
    try:
        ph.verify(stored_hash, password)
        return True
    except (VerifyMismatchError, InvalidHashError):
        return False


def needs_rehash(stored_hash: str) -> bool:
    try:
        return ph.check_needs_rehash(stored_hash)
    except Exception:
        return True


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(db: Session, user: User, ip: str = "", ua: str = "") -> str:
    token = secrets.token_urlsafe(48)
    expires = datetime.utcnow() + timedelta(hours=24)
    session = UserSession(
        user_id=user.id,
        token_hash=hash_token(token),
        ip_address=ip[:45],
        user_agent=ua[:500],
        expires_at=expires,
    )
    db.add(session)
    db.commit()
    return token


def validate_session(db: Session, token: str) -> User | None:
    """Validate a session token and return the user if valid."""
    token_h = hash_token(token)
    session = db.query(UserSession).filter(
        UserSession.token_hash == token_h,
        UserSession.is_active == True,
        UserSession.expires_at > datetime.utcnow(),
    ).first()
    if not session:
        return None
    user = db.query(User).filter(User.id == session.user_id, User.is_active == True).first()
    return user


def logout_session(db: Session, token: str):
    token_h = hash_token(token)
    db.query(UserSession).filter(
        UserSession.token_hash == token_h
    ).update({"is_active": False})
    db.commit()


def logout_all_sessions(db: Session, user_id: int):
    db.query(UserSession).filter(
        UserSession.user_id == user_id
    ).update({"is_active": False})
    db.commit()


def has_permission(role: str, permission: str) -> bool:
    perms = ROLES.get(role, [])
    return permission in perms


def role_level(role: str) -> int:
    return ROLE_HIERARCHY.get(role, -1)


def log_audit(db: Session, user_id: int | None, action: str,
              resource_type: str = "", resource_id: str = "",
              result: str = "success", ip: str = "", meta: dict = None):
    entry = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=str(resource_id),
        result=result,
        ip_address=ip[:45],
        metadata_json=meta or {},
    )
    db.add(entry)
    db.commit()


def require_auth(f):
    """Decorator: require a valid session token."""
    @wraps(f)
    def decorated(*args, **kwargs):
        from flask import request, jsonify, g
        auth_header = request.headers.get("Authorization", "")
        token = None
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
        if not token:
            token = request.cookies.get("aegis_session")
        if not token:
            return jsonify({"error": "Authentication required"}), 401

        db = next(get_db())
        user = validate_session(db, token)
        if not user:
            return jsonify({"error": "Invalid or expired session"}), 401
        if not user.is_active:
            return jsonify({"error": "Account deactivated"}), 403
        g.current_user = user
        g.session_token = token
        return f(*args, **kwargs)
    return decorated


def require_permission(permission: str):
    """Decorator: require a specific permission."""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            from flask import g, jsonify
            if not hasattr(g, "current_user") or not g.current_user:
                return jsonify({"error": "Authentication required"}), 401
            if not has_permission(g.current_user.role, permission):
                log_audit(
                    next(get_db()), g.current_user.id,
                    f"permission_denied:{permission}",
                    result="denied",
                )
                return jsonify({"error": "Insufficient permissions"}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator


def require_role(min_role: str):
    """Decorator: require at minimum a certain role level."""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            from flask import g, jsonify
            if not hasattr(g, "current_user") or not g.current_user:
                return jsonify({"error": "Authentication required"}), 401
            if role_level(g.current_user.role) < role_level(min_role):
                log_audit(
                    next(get_db()), g.current_user.id,
                    f"role_denied:{min_role}",
                    result="denied",
                )
                return jsonify({"error": f"Requires {min_role} role or higher"}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator
