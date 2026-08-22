"""
AEGIS Admin Routes
User management, system configuration, security dashboard, audit logs.
All routes protected server-side with role verification.
"""
from datetime import datetime, timedelta

from flask import Blueprint, request, jsonify, g

from models.database import User, UserSession, AuditLog, Event, Analysis, get_db
from middleware.auth import require_auth, require_role, hash_password, log_audit
from middleware.rate_limiter import limiter

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/api/admin/users", methods=["GET"])
@require_auth
@require_role("ADMIN")
def list_users():
    db = next(get_db())
    users = db.query(User).order_by(User.created_at.desc()).all()
    return jsonify({
        "users": [{
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "role": u.role,
            "display_name": u.display_name,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "last_login": u.last_login.isoformat() if u.last_login else None,
            "failed_login_count": u.failed_login_count,
        } for u in users]
    })


@admin_bp.route("/api/admin/users/<int:user_id>/role", methods=["PUT"])
@require_auth
@require_role("ADMIN")
def update_user_role(user_id):
    db = next(get_db())
    data = request.get_json(silent=True) or {}
    new_role = data.get("role", "")

    if new_role not in ("USER", "ANALYST", "ADMIN"):
        return jsonify({"error": "Invalid role"}), 400

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    old_role = user.role
    user.role = new_role
    db.commit()

    log_audit(db, g.current_user.id, "role_change", "user", str(user_id),
              ip=request.remote_addr,
              meta={"old_role": old_role, "new_role": new_role})

    return jsonify({"ok": True, "user_id": user_id, "role": new_role})


@admin_bp.route("/api/admin/users/<int:user_id>/deactivate", methods=["POST"])
@require_auth
@require_role("ADMIN")
def deactivate_user(user_id):
    db = next(get_db())
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    if user.id == g.current_user.id:
        return jsonify({"error": "Cannot deactivate your own account"}), 400

    user.is_active = False
    db.commit()

    log_audit(db, g.current_user.id, "user_deactivated", "user", str(user_id),
              ip=request.remote_addr)

    return jsonify({"ok": True})


@admin_bp.route("/api/admin/security", methods=["GET"])
@require_auth
@require_role("ADMIN")
def security_dashboard():
    db = next(get_db())
    now = datetime.utcnow()
    last_24h = now - timedelta(hours=24)
    last_7d = now - timedelta(days=7)

    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    active_sessions = db.query(UserSession).filter(
        UserSession.is_active == True,
        UserSession.expires_at > now,
    ).count()

    failed_logins_24h = db.query(AuditLog).filter(
        AuditLog.action == "login_failed",
        AuditLog.created_at > last_24h,
    ).count()

    failed_logins_7d = db.query(AuditLog).filter(
        AuditLog.action == "login_failed",
        AuditLog.created_at > last_7d,
    ).count()

    analyses_total = db.query(Analysis).count()
    analyses_24h = db.query(Analysis).filter(
        Analysis.created_at > last_24h
    ).count()

    events_total = db.query(Event).count()

    # Rate limit events (approximation)
    rate_limit_events = failed_logins_24h  # simplified

    return jsonify({
        "active_users": active_users,
        "total_users": total_users,
        "active_sessions": active_sessions,
        "failed_logins_24h": failed_logins_24h,
        "failed_logins_7d": failed_logins_7d,
        "rate_limit_events": rate_limit_events,
        "total_analyses": analyses_total,
        "analyses_24h": analyses_24h,
        "total_events": events_total,
        "system_health": "operational",
        "database_health": "operational",
    })


@admin_bp.route("/api/admin/audit", methods=["GET"])
@require_auth
@require_role("ADMIN")
def audit_logs():
    db = next(get_db())
    limit = min(int(request.args.get("limit", 50)), 200)
    offset = int(request.args.get("offset", 0))

    logs = db.query(AuditLog).order_by(
        AuditLog.created_at.desc()
    ).offset(offset).limit(limit).all()

    total = db.query(AuditLog).count()

    return jsonify({
        "logs": [{
            "id": l.id,
            "user_id": l.user_id,
            "action": l.action,
            "resource_type": l.resource_type,
            "resource_id": l.resource_id,
            "result": l.result,
            "ip_address": l.ip_address,
            "created_at": l.created_at.isoformat() if l.created_at else None,
        } for l in logs],
        "total": total,
        "limit": limit,
        "offset": offset,
    })


@admin_bp.route("/api/admin/users", methods=["POST"])
@require_auth
@require_role("ADMIN")
def create_user():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = data.get("role", "USER")

    if not username or len(username) < 3:
        return jsonify({"error": "Username must be at least 3 characters"}), 400
    if not email or "@" not in email:
        return jsonify({"error": "Valid email required"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400
    if role not in ("USER", "ANALYST", "ADMIN"):
        return jsonify({"error": "Invalid role"}), 400

    db = next(get_db())
    if db.query(User).filter(User.username == username).first():
        return jsonify({"error": "Username already taken"}), 409
    if db.query(User).filter(User.email == email).first():
        return jsonify({"error": "Email already registered"}), 409

    user = User(
        username=username,
        email=email,
        password_hash=hash_password(password),
        role=role,
        display_name=username,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    log_audit(db, g.current_user.id, "user_created", "user", str(user.id),
              ip=request.remote_addr,
              meta={"created_username": username, "role": role})

    return jsonify({
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
        }
    }), 201
