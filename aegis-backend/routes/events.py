"""
AEGIS Events & Analysis Routes
CRUD for disaster events, running analysis, zone inspection.
"""
from datetime import datetime

from flask import Blueprint, request, jsonify, g

from models.database import Event, EventZone, SatelliteData, Analysis, PriorityRanking, get_db
from middleware.auth import require_auth, require_permission
from engine.analysis_engine import run_full_analysis
from engine.demo_data import DEMO_EVENTS

events_bp = Blueprint("events", __name__)


def seed_demo_events(db):
    """Seed demo events if the database is empty."""
    if db.query(Event).count() > 0:
        return
    for ev in DEMO_EVENTS:
        event = Event(
            event_name=ev["event_name"],
            event_type=ev["event_type"],
            severity=ev["severity"],
            status=ev["status"],
            description=ev["description"],
            latitude=ev["latitude"],
            longitude=ev["longitude"],
            radius_km=ev["radius_km"],
            start_date=datetime.fromisoformat(ev["start_date"]),
            created_by=None,
        )
        db.add(event)
        db.flush()
        sat = SatelliteData(
            event_id=event.id,
            source=ev["satellite"]["source"],
            capture_date=datetime.fromisoformat(ev["start_date"]),
            ndvi_before=ev["satellite"]["ndvi_before"],
            ndvi_after=ev["satellite"]["ndvi_after"],
            ndwi_before=ev["satellite"]["ndwi_before"],
            ndwi_after=ev["satellite"]["ndwi_after"],
            cloud_cover_pct=ev["satellite"]["cloud_cover_pct"],
            resolution_m=ev["satellite"]["resolution_m"],
        )
        db.add(sat)
    db.commit()


@events_bp.route("/api/events", methods=["GET"])
@require_auth
def list_events():
    db = next(get_db())
    seed_demo_events(db)
    events = db.query(Event).order_by(Event.created_at.desc()).all()
    return jsonify({
        "events": [{
            "id": e.id,
            "event_name": e.event_name,
            "event_type": e.event_type,
            "severity": e.severity,
            "status": e.status,
            "description": e.description,
            "latitude": e.latitude,
            "longitude": e.longitude,
            "radius_km": e.radius_km,
            "start_date": e.start_date.isoformat() if e.start_date else None,
            "created_at": e.created_at.isoformat() if e.created_at else None,
        } for e in events]
    })


@events_bp.route("/api/events/<int:event_id>", methods=["GET"])
@require_auth
def get_event(event_id):
    db = next(get_db())
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        return jsonify({"error": "Event not found"}), 404

    zones = db.query(EventZone).filter(EventZone.event_id == event_id).all()
    satellite = db.query(SatelliteData).filter(SatelliteData.event_id == event_id).first()

    return jsonify({
        "event": {
            "id": event.id,
            "event_name": event.event_name,
            "event_type": event.event_type,
            "severity": event.severity,
            "status": event.status,
            "description": event.description,
            "latitude": event.latitude,
            "longitude": event.longitude,
            "radius_km": event.radius_km,
            "start_date": event.start_date.isoformat() if event.start_date else None,
        },
        "zones": [{
            "id": z.id,
            "zone_name": z.zone_name,
            "zone_type": z.zone_type,
            "severity": z.severity,
            "latitude": z.latitude,
            "longitude": z.longitude,
            "area_km2": z.area_km2,
            "population_exposed": z.population_exposed,
            "infrastructure_score": z.infrastructure_score,
            "confidence": z.confidence,
            "metadata_json": z.metadata_json or {},
        } for z in zones],
        "satellite": {
            "source": satellite.source if satellite else None,
            "ndvi_before": satellite.ndvi_before if satellite else None,
            "ndvi_after": satellite.ndvi_after if satellite else None,
            "ndwi_before": satellite.ndwi_before if satellite else None,
            "ndwi_after": satellite.ndwi_after if satellite else None,
            "cloud_cover_pct": satellite.cloud_cover_pct if satellite else None,
        } if satellite else None,
    })


@events_bp.route("/api/events/<int:event_id>/analyze", methods=["POST"])
@require_auth
@require_permission("run_analysis")
def run_analysis(event_id):
    db = next(get_db())
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        return jsonify({"error": "Event not found"}), 404

    # Check for existing completed analysis
    existing = db.query(Analysis).filter(
        Analysis.event_id == event_id,
        Analysis.status == "COMPLETED",
    ).first()
    if existing:
        # Return cached results
        return jsonify({
            "analysis_id": existing.id,
            "status": "COMPLETED",
            "results": existing.results_json,
            "cached": True,
        })

    # Create analysis record
    analysis = Analysis(
        event_id=event_id,
        user_id=g.current_user.id,
        status="RUNNING",
        started_at=datetime.utcnow(),
        progress=0.1,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    # Get satellite data
    satellite = db.query(SatelliteData).filter(SatelliteData.event_id == event_id).first()
    sat_data = None
    if satellite:
        sat_data = {
            "ndvi_before": satellite.ndvi_before,
            "ndvi_after": satellite.ndvi_after,
            "ndwi_before": satellite.ndwi_before,
            "ndwi_after": satellite.ndwi_after,
            "source": satellite.source,
        }

    # Run analysis
    event_data = {
        "event_type": event.event_type,
        "latitude": event.latitude,
        "longitude": event.longitude,
        "radius_km": event.radius_km,
        "event_name": event.event_name,
    }

    results = run_full_analysis(event_data, sat_data)

    # Update analysis
    analysis.status = "COMPLETED"
    analysis.completed_at = datetime.utcnow()
    analysis.results_json = results
    analysis.progress = 1.0
    analysis.processing_time_ms = results.get("processing_time_ms", 0)
    db.commit()

    # Store zones
    for zone_data in results.get("zones", []):
        zone = EventZone(
            event_id=event_id,
            zone_name=zone_data["zone_name"],
            zone_type=zone_data["zone_type"],
            severity=zone_data["severity"],
            latitude=zone_data["latitude"],
            longitude=zone_data["longitude"],
            area_km2=zone_data["area_km2"],
            population_exposed=zone_data["population_exposed"],
            infrastructure_score=zone_data["infrastructure_score"],
            confidence=zone_data["confidence"],
            geometry=zone_data.get("geometry", ""),
            metadata_json=zone_data.get("infrastructure_detail", {}),
        )
        db.add(zone)
    db.flush()

    # Store priority rankings
    for p in results.get("priorities", []):
        matching_zone = db.query(EventZone).filter(
            EventZone.event_id == event_id,
            EventZone.zone_name == p["zone_name"],
        ).first()
        if matching_zone:
            ranking = PriorityRanking(
                analysis_id=analysis.id,
                zone_id=matching_zone.id,
                rank=p["rank"],
                priority_score=p["priority_score"],
                priority_label=p["priority_label"],
                explanation=p["explanation"],
                factors=p["factors"],
            )
            db.add(ranking)
    db.commit()

    # Update event severity from analysis
    event.severity = results["summary"]["overall_severity"]
    db.commit()

    return jsonify({
        "analysis_id": analysis.id,
        "status": "COMPLETED",
        "results": results,
        "cached": False,
    })


@events_bp.route("/api/events/<int:event_id>/zones/<int:zone_id>", methods=["GET"])
@require_auth
def get_zone_detail(event_id, zone_id):
    db = next(get_db())
    zone = db.query(EventZone).filter(
        EventZone.id == zone_id,
        EventZone.event_id == event_id,
    ).first()
    if not zone:
        return jsonify({"error": "Zone not found"}), 404

    # Get latest priority ranking for this zone
    ranking = db.query(PriorityRanking).join(Analysis).filter(
        PriorityRanking.zone_id == zone_id,
        Analysis.event_id == event_id,
    ).order_by(Analysis.completed_at.desc()).first()

    return jsonify({
        "zone": {
            "id": zone.id,
            "zone_name": zone.zone_name,
            "zone_type": zone.zone_type,
            "severity": zone.severity,
            "latitude": zone.latitude,
            "longitude": zone.longitude,
            "area_km2": zone.area_km2,
            "population_exposed": zone.population_exposed,
            "infrastructure_score": zone.infrastructure_score,
            "confidence": zone.confidence,
            "geometry": zone.geometry,
            "metadata_json": zone.metadata_json or {},
        },
        "priority": {
            "rank": ranking.rank if ranking else None,
            "priority_score": ranking.priority_score if ranking else None,
            "priority_label": ranking.priority_label if ranking else None,
            "explanation": ranking.explanation if ranking else "",
            "factors": ranking.factors if ranking else {},
        } if ranking else None,
    })


@events_bp.route("/api/events", methods=["POST"])
@require_auth
@require_permission("manage_analyses")
def create_event():
    data = request.get_json(silent=True) or {}
    name = (data.get("event_name") or "").strip()
    event_type = data.get("event_type", "flood")
    lat = data.get("latitude")
    lng = data.get("longitude")

    if not name:
        return jsonify({"error": "Event name required"}), 400
    if lat is None or lng is None:
        return jsonify({"error": "Latitude and longitude required"}), 400
    if event_type not in ("flood", "wildfire", "earthquake", "storm"):
        return jsonify({"error": "Invalid event type"}), 400
    try:
        lat, lng = float(lat), float(lng)
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid coordinates"}), 400
    if not (-90 <= lat <= 90) or not (-180 <= lng <= 180):
        return jsonify({"error": "Coordinates out of range"}), 400

    db = next(get_db())
    event = Event(
        event_name=name[:200],
        event_type=event_type,
        severity=data.get("severity", "MODERATE"),
        status="ACTIVE",
        description=(data.get("description") or "")[:2000],
        latitude=lat,
        longitude=lng,
        radius_km=float(data.get("radius_km", 50.0)),
        created_by=g.current_user.id,
    )
    db.add(event)
    db.commit()
    db.refresh(event)

    return jsonify({
        "event": {
            "id": event.id,
            "event_name": event.event_name,
            "event_type": event.event_type,
            "severity": event.severity,
            "status": event.status,
            "latitude": event.latitude,
            "longitude": event.longitude,
            "radius_km": event.radius_km,
        }
    }), 201
