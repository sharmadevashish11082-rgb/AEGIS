"""
AEGIS - Advanced Emergency Geospatial Intelligence System
Main Flask Application with security middleware.
"""
import os
from datetime import datetime

from flask import Flask, jsonify, g, send_from_directory
from flask_cors import CORS

from models.database import init_db, reset_db, SessionLocal
from routes.auth import auth_bp
from routes.events import events_bp
from routes.admin import admin_bp
from middleware.auth import validate_session

# Environment validation
REQUIRED_ENV = ["DATABASE_URL", "SESSION_SECRET"]
OPTIONAL_ENV = ["NASA_FIRMS_API_KEY", "SENTINEL_CLIENT_ID", "SENTINEL_CLIENT_SECRET"]
DEMO_ONLY = ["SENTINEL_CLIENT_ID", "SENTINEL_CLIENT_SECRET", "NASA_FIRMS_API_KEY"]

def validate_env():
    missing = []
    for var in REQUIRED_ENV:
        if not os.environ.get(var):
            missing.append(var)
    if missing:
        print(f"[AEGIS] WARNING: Missing required env vars: {', '.join(missing)}")
        print("[AEGIS] Running in DEMO MODE with defaults.")
    for var in OPTIONAL_ENV:
        if not os.environ.get(var):
            print(f"[AEGIS] INFO: {var} not set. Using demo mode for this provider.")

validate_env()


def _seed_default_users():
    """Create default demo users if no users exist."""
    from models.database import User
    from middleware.auth import hash_password

    db = SessionLocal()
    if db.query(User).count() > 0:
        db.close()
        return

    defaults = [
        {"username": "admin", "email": "admin@aegis.gov", "password": "admin12345", "role": "ADMIN", "display_name": "System Admin"},
        {"username": "analyst", "email": "analyst@aegis.gov", "password": "analyst12345", "role": "ANALYST", "display_name": "Senior Analyst"},
        {"username": "user", "email": "user@aegis.gov", "password": "user12345", "role": "USER", "display_name": "Field Operator"},
    ]
    for u in defaults:
        user = User(
            username=u["username"],
            email=u["email"],
            password_hash=hash_password(u["password"]),
            role=u["role"],
            display_name=u["display_name"],
        )
        db.add(user)
    db.commit()
    db.close()
    print("[AEGIS] Seeded 3 demo users: admin/admin12345, analyst/analyst12345, user/user12345")


def create_app():
    app = Flask(__name__)

    # Configuration
    app.config["SECRET_KEY"] = os.environ.get("SESSION_SECRET", "aegis-demo-secret-change-in-production")
    app.config["DEBUG"] = os.environ.get("DEBUG", "false").lower() == "true"
    app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # 10MB upload limit

    # CORS
    is_prod = os.environ.get("FLASK_ENV") == "production"
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:5173", "http://localhost:3000"],
            "supports_credentials": True,
            "allow_headers": ["Content-Type", "Authorization"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        }
    })

    # Security headers
    @app.after_request
    def add_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        if is_prod:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        # CSP
        csp = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data: https:; "
            "connect-src 'self' http://localhost:5173 http://localhost:3000; "
            "frame-ancestors 'none'"
        )
        response.headers["Content-Security-Policy"] = csp
        return response

    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(events_bp)
    app.register_blueprint(admin_bp)

    # Initialize database and seed default users
    with app.app_context():
        init_db()
        _seed_default_users()

    # Health check
    @app.route("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "service": "AEGIS",
            "version": "1.0.0",
            "timestamp": datetime.utcnow().isoformat(),
            "demo_mode": not bool(os.environ.get("NASA_FIRMS_API_KEY")),
        })

    # Serve frontend in production
    static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "aegis-ui", "dist"))

    @app.route("/assets/<path:path>")
    def serve_assets(path):
        return send_from_directory(os.path.join(static_dir, "assets"), path)

    @app.route("/")
    def serve_index():
        return send_from_directory(static_dir, "index.html")

    @app.route("/<path:path>")
    def serve_frontend(path):
        if path.startswith("api/"):
            return jsonify({"error": "Not found"}), 404
        file_path = os.path.join(static_dir, path)
        if os.path.isfile(file_path):
            return send_from_directory(static_dir, path)
        return send_from_directory(static_dir, "index.html")

    # Error handlers
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Not found"}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"error": "Internal server error"}), 500

    @app.errorhandler(413)
    def too_large(e):
        return jsonify({"error": "File too large. Maximum size is 10MB."}), 413

    return app


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("DEBUG", "false").lower() == "true"
    print(f"\n{'='*50}")
    print(f"  AEGIS - Advanced Emergency Geospatial Intelligence System")
    print(f"  Running on http://localhost:{port}")
    print(f"  Debug mode: {debug}")
    print(f"  Demo mode: {not bool(os.environ.get('NASA_FIRMS_API_KEY'))}")
    print(f"{'='*50}\n")
    app = create_app()
    app.run(host="127.0.0.1", port=port, debug=debug)
