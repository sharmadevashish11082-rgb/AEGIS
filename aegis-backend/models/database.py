"""
AEGIS Database Models
SQLite + SQLAlchemy ORM with parameterized queries (SQL injection protection).
"""
import os
import secrets
from datetime import datetime, timedelta
from sqlalchemy import (
    create_engine, Column, Integer, String, Float, Text, Boolean,
    DateTime, ForeignKey, JSON, Enum as SAEnum, Index, event
)
from sqlalchemy.orm import declarative_base, relationship, sessionmaker, scoped_session
from sqlalchemy.pool import StaticPool

DB_PATH = os.environ.get("DATABASE_URL", "aegis.db")

engine = create_engine(
    f"sqlite:///{DB_PATH}",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
    echo=False,
)

SessionLocal = scoped_session(sessionmaker(bind=engine))
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(80), unique=True, nullable=False, index=True)
    email = Column(String(200), unique=True, nullable=False, index=True)
    password_hash = Column(String(256), nullable=False)
    role = Column(String(20), nullable=False, default="USER")  # USER, ANALYST, ADMIN
    display_name = Column(String(120), default="")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    failed_login_count = Column(Integer, default=0)
    locked_until = Column(DateTime, nullable=True)

    analyses = relationship("Analysis", back_populates="owner")
    sessions = relationship("UserSession", back_populates="user", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="user")


class UserSession(Base):
    __tablename__ = "user_sessions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token_hash = Column(String(64), unique=True, nullable=False)
    ip_address = Column(String(45), default="")
    user_agent = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=False)
    is_active = Column(Boolean, default=True)

    user = relationship("User", back_populates="sessions")


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    event_name = Column(String(200), nullable=False)
    event_type = Column(String(50), nullable=False)  # flood, wildfire, earthquake, storm
    severity = Column(String(20), nullable=False, default="MODERATE")
    status = Column(String(20), nullable=False, default="ACTIVE")
    description = Column(Text, default="")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    radius_km = Column(Float, default=50.0)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    analyses = relationship("Analysis", back_populates="event")
    zones = relationship("EventZone", back_populates="event", cascade="all, delete-orphan")
    satellite_data = relationship("SatelliteData", back_populates="event")


class EventZone(Base):
    __tablename__ = "event_zones"

    id = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    zone_name = Column(String(200), nullable=False)
    zone_type = Column(String(50), nullable=False)  # damage, evacuation, safe, infrastructure
    severity = Column(String(20), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    area_km2 = Column(Float, default=0.0)
    population_exposed = Column(Integer, default=0)
    infrastructure_score = Column(Float, default=0.0)
    confidence = Column(Float, default=0.0)
    geometry = Column(Text, default="")  # GeoJSON polygon or circle
    metadata_json = Column(JSON, default=dict)

    event = relationship("Event", back_populates="zones")


class SatelliteData(Base):
    __tablename__ = "satellite_data"

    id = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    source = Column(String(50), nullable=False)  # sentinel2, landsat, modis, demo
    capture_date = Column(DateTime, nullable=True)
    ndvi_before = Column(Float, nullable=True)
    ndvi_after = Column(Float, nullable=True)
    ndwi_before = Column(Float, nullable=True)
    ndwi_after = Column(Float, nullable=True)
    change_magnitude = Column(Float, nullable=True)
    cloud_cover_pct = Column(Float, default=0.0)
    resolution_m = Column(Float, default=10.0)
    bbox = Column(JSON, default=dict)  # {min_lat, max_lat, min_lng, max_lng}
    metadata_json = Column(JSON, default=dict)

    event = relationship("Event", back_populates="satellite_data")


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    analysis_type = Column(String(50), nullable=False, default="comprehensive")
    status = Column(String(20), nullable=False, default="PENDING")  # PENDING, RUNNING, COMPLETED, FAILED
    progress = Column(Float, default=0.0)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    results_json = Column(JSON, default=dict)
    model_version = Column(String(50), default="aegis-ml-v1.0")
    processing_time_ms = Column(Integer, default=0)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    event = relationship("Event", back_populates="analyses")
    owner = relationship("User", back_populates="analyses")
    priority_rankings = relationship("PriorityRanking", back_populates="analysis")


class PriorityRanking(Base):
    __tablename__ = "priority_rankings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    analysis_id = Column(Integer, ForeignKey("analyses.id"), nullable=False)
    zone_id = Column(Integer, ForeignKey("event_zones.id"), nullable=False)
    rank = Column(Integer, nullable=False)
    priority_score = Column(Float, nullable=False)
    priority_label = Column(String(20), nullable=False)  # CRITICAL, HIGH, MODERATE, LOW
    explanation = Column(Text, default="")
    factors = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)

    analysis = relationship("Analysis", back_populates="priority_rankings")
    zone = relationship("EventZone")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(50), default="")
    resource_id = Column(String(50), default="")
    result = Column(String(20), default="success")  # success, failure, denied
    ip_address = Column(String(45), default="")
    metadata_json = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="audit_logs")

    __table_args__ = (
        Index("idx_audit_user", "user_id"),
        Index("idx_audit_action", "action"),
        Index("idx_audit_created", "created_at"),
    )


def init_db():
    """Create all tables."""
    Base.metadata.create_all(bind=engine)


def reset_db():
    """Drop and recreate all tables (demo only)."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
