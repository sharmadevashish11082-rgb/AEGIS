"""
AEGIS Auth Routes
Registration, login, logout, session management.
"""
import re
from datetime import datetime

from flask import Blueprint, request, jsonify, g

from models.database import User, get_db
from middleware.auth import (
    hash_password, verify_password, needs_rehash,
    create_session, logout_session, logout_all_sessions,
    log_audit, require_auth,
)
from middleware.rate_limiter import rate_limit

auth_bp = Blueprint("auth", __name__)

USERNAME_RE = re.compile(r"^[a-zA-Z0-9_]{3,40}$")
EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$")


def validate_registration(data: dict) -> tuple[dict | None, str | None]:
    username = (data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not username or not USERNAME_RE.match(username):
        return None, "Username must be 3-40 characters, alphanumeric and underscores only."
    if not email or not EMAIL_RE.match(email):
        return None, "Valid email address required."
    if len(password) < 8:
        return None, "Password must be at least 8 characters."
    if len(password) > 128:
        return None, "Password must not exceed 128 characters."

    return {"username": username, "email": email, "password": password}, None


@auth_bp.route("/api/auth/register", methods=["POST"])
@rate_limit("register")
def register():
    data = request.get_json(silent=True) or {}
    validated, error = validate_registration(data)
    if error:
        return jsonify({"error": error}), 400

    db = next(get_db())
    if db.query(User).filter(User.username == validated["username"]).first():
        return jsonify({"error": "Username already taken"}), 409
    if db.query(User).filter(User.email == validated["email"]).first():
        return jsonify({"error": "Email already registered"}), 409

    user = User(
        username=validated["username"],
        email=validated["email"],
        password_hash=hash_password(validated["password"]),
        role="USER",
        display_name=validated["username"],
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_session(db, user, request.remote_addr, request.user_agent.string)
    log_audit(db, user.id, "register", "user", str(user.id),
              ip=request.remote_addr)

    resp = jsonify({
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "display_name": user.display_name,
        },
        "token": token,
    })
    resp.set_cookie(
        "aegis_session", token,
        httponly=True,
        secure=False,  # set True in production HTTPS
        samesite="Lax",
        max_age=86400,
    )
    return resp, 201


@auth_bp.route("/api/auth/login", methods=["POST"])
@rate_limit("login")
def login():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return jsonify({"error": "Username and password required"}), 400

    db = next(get_db())
    user = db.query(User).filter(
        (User.username == username) | (User.email == username)
    ).first()

    if not user:
        log_audit(db, None, "login_failed", "user", username,
                  result="failure", ip=request.remote_addr,
                  meta={"reason": "user_not_found"})
        return jsonify({"error": "Invalid credentials"}), 401

    if user.locked_until and user.locked_until > datetime.utcnow():
        return jsonify({"error": "Account temporarily locked. Try again later."}), 423

    if not verify_password(user.password_hash, password):
        user.failed_login_count += 1
        if user.failed_login_count >= 5:
            from datetime import timedelta
            user.locked_until = datetime.utcnow() + timedelta(minutes=15)
        db.commit()
        log_audit(db, user.id, "login_failed", "user", str(user.id),
                  result="failure", ip=request.remote_addr,
                  meta={"attempts": user.failed_login_count})
        return jsonify({"error": "Invalid credentials"}), 401

    if not user.is_active:
        return jsonify({"error": "Account deactivated"}), 403

    # Successful login
    user.failed_login_count = 0
    user.locked_until = None
    user.last_login = datetime.utcnow()
    if needs_rehash(user.password_hash):
        user.password_hash = hash_password(password)
    db.commit()

    token = create_session(db, user, request.remote_addr, request.user_agent.string)
    log_audit(db, user.id, "login", "user", str(user.id),
              ip=request.remote_addr)

    resp = jsonify({
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "display_name": user.display_name,
        },
        "token": token,
    })
    resp.set_cookie(
        "aegis_session", token,
        httponly=True,
        secure=False,
        samesite="Lax",
        max_age=86400,
    )
    return resp


@auth_bp.route("/api/auth/logout", methods=["POST"])
@require_auth
def logout():
    db = next(get_db())
    logout_session(db, g.session_token)
    log_audit(db, g.current_user.id, "logout", "user", str(g.current_user.id),
              ip=request.remote_addr)
    resp = jsonify({"ok": True})
    resp.delete_cookie("aegis_session")
    return resp


@auth_bp.route("/api/auth/me", methods=["GET"])
@require_auth
def me():
    u = g.current_user
    return jsonify({
        "user": {
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "role": u.role,
            "display_name": u.display_name,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "last_login": u.last_login.isoformat() if u.last_login else None,
        }
    })


@auth_bp.route("/api/auth/change-password", methods=["POST"])
@require_auth
def change_password():
    data = request.get_json(silent=True) or {}
    current = data.get("current_password", "")
    new_pw = data.get("new_password", "")

    if not current or not new_pw:
        return jsonify({"error": "Current and new password required"}), 400
    if len(new_pw) < 8:
        return jsonify({"error": "New password must be at least 8 characters"}), 400

    db = next(get_db())
    user = db.query(User).filter(User.id == g.current_user.id).first()
    if not verify_password(user.password_hash, current):
        return jsonify({"error": "Current password is incorrect"}), 401

    user.password_hash = hash_password(new_pw)
    db.commit()
    log_audit(db, user.id, "password_change", "user", str(user.id),
              ip=request.remote_addr)
    return jsonify({"ok": True, "message": "Password changed successfully"})


@auth_bp.route("/api/auth/logout-all", methods=["POST"])
@require_auth
def logout_all():
    db = next(get_db())
    logout_all_sessions(db, g.current_user.id)
    log_audit(db, g.current_user.id, "logout_all", "user", str(g.current_user.id),
              ip=request.remote_addr)
    resp = jsonify({"ok": True})
    resp.delete_cookie("aegis_session")
    return resp
