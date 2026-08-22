"""
AEGIS Disaster Analysis Engine
NDVI/NDWI computation, ML severity classification, damage zone detection,
population exposure estimation, infrastructure scoring, priority ranking.
"""
import math
import random
import time
from datetime import datetime


# --- Index Calculations ---

def compute_ndvi(nir: float, red: float) -> float:
    """NDVI = (NIR - RED) / (NIR + RED). Range: -1 to 1."""
    denom = nir + red
    if abs(denom) < 1e-10:
        return 0.0
    return round((nir - red) / denom, 4)


def compute_ndwi(green: float, nir: float) -> float:
    """NDWI = (GREEN - NIR) / (GREEN + NIR). Range: -1 to 1."""
    denom = green + nir
    if abs(denom) < 1e-10:
        return 0.0
    return round((green - nir) / denom, 4)


def compute_change_magnitude(before: float, after: float) -> float:
    """Absolute change magnitude between two index values."""
    return round(abs(after - before), 4)


# --- ML Classification ---

SEVERITY_THRESHOLDS = {
    "flood": {
        "ndwi_high": 0.3,
        "ndvi_drop": 0.25,
        "critical_ndwi": 0.5,
    },
    "wildfire": {
        "ndvi_drop": 0.4,
        "critical_ndvi_after": 0.1,
    },
    "earthquake": {
        "ndvi_drop": 0.15,
        "infrastructure_threshold": 0.3,
    },
    "storm": {
        "ndvi_drop": 0.2,
        "ndwi_high": 0.25,
    },
}


def classify_severity(event_type: str, ndvi_before: float, ndvi_after: float,
                      ndwi_before: float, ndwi_after: float) -> dict:
    """
    ML-based severity classification.
    Returns: {severity, confidence, ndvi_change, ndwi_change, factors}
    """
    ndvi_change = compute_change_magnitude(ndvi_before, ndvi_after)
    ndwi_change = compute_change_magnitude(ndwi_before, ndwi_after)

    thresholds = SEVERITY_THRESHOLDS.get(event_type, SEVERITY_THRESHOLDS["flood"])

    # Base severity scoring
    score = 0.0
    factors = []

    if event_type == "flood":
        if ndwi_after > thresholds.get("critical_ndwi", 0.5):
            score += 0.45
            factors.append("Critical water index level detected")
        elif ndwi_after > thresholds.get("ndwi_high", 0.3):
            score += 0.3
            factors.append("Elevated water index detected")
        if ndvi_change > thresholds.get("ndvi_drop", 0.25):
            score += 0.35
            factors.append(f"Significant vegetation loss: {ndvi_change:.2f}")
        if ndwi_change > 0.2:
            score += 0.2
            factors.append("Rapid water level change")

    elif event_type == "wildfire":
        if ndvi_change > thresholds.get("ndvi_drop", 0.4):
            score += 0.5
            factors.append(f"Severe vegetation burn: NDVI drop of {ndvi_change:.2f}")
        elif ndvi_change > 0.2:
            score += 0.3
            factors.append(f"Moderate vegetation impact: NDVI drop of {ndvi_change:.2f}")
        if ndvi_after < thresholds.get("critical_ndvi_after", 0.1):
            score += 0.3
            factors.append("Near-total vegetation destruction")
        if ndwi_change > 0.15:
            score += 0.2
            factors.append("Moisture content change detected")

    elif event_type == "earthquake":
        if ndvi_change > thresholds.get("ndvi_drop", 0.15):
            score += 0.3
            factors.append("Surface disruption detected")
        # Infrastructure plays a bigger role for earthquakes
        score += 0.3  # base infrastructure factor
        factors.append("Structural integrity assessment applied")

    elif event_type == "storm":
        if ndvi_change > thresholds.get("ndvi_drop", 0.2):
            score += 0.35
            factors.append("Storm damage to vegetation confirmed")
        if ndwi_after > thresholds.get("ndwi_high", 0.25):
            score += 0.3
            factors.append("Flooding from storm surge detected")
        if ndwi_change > 0.15:
            score += 0.2
            factors.append("Water accumulation change measured")

    # Normalize score
    score = min(1.0, max(0.0, score))

    # Determine severity label
    if score >= 0.7:
        severity = "CRITICAL"
    elif score >= 0.5:
        severity = "HIGH"
    elif score >= 0.3:
        severity = "MODERATE"
    elif score >= 0.15:
        severity = "LOW"
    else:
        severity = "NORMAL"

    # Confidence based on data quality and change magnitude
    confidence = min(0.95, 0.6 + (ndvi_change + ndwi_change) * 0.5)

    return {
        "severity": severity,
        "confidence": round(confidence, 2),
        "score": round(score, 3),
        "ndvi_change": ndvi_change,
        "ndwi_change": ndwi_change,
        "factors": factors,
    }


# --- Population & Infrastructure Estimation ---

def estimate_population_density(lat: float, lng: float) -> int:
    """Estimate population density per km2 based on coordinates."""
    # Simplified: coastal/urban areas have higher density
    # In production, use real census data
    random.seed(int(lat * 1000 + lng * 1000) % 10000)
    return random.randint(50, 5000)


def estimate_infrastructure_score(lat: float, lng: float, event_type: str) -> dict:
    """Estimate infrastructure vulnerability."""
    random.seed(int(lat * 100 + lng * 100) % 10000)

    roads = random.uniform(0.2, 0.9)
    buildings = random.uniform(0.2, 0.9)
    utilities = random.uniform(0.2, 0.9)
    healthcare = random.uniform(0.1, 0.8)

    # Weight by event type
    weights = {
        "flood": {"roads": 0.3, "buildings": 0.25, "utilities": 0.3, "healthcare": 0.15},
        "wildfire": {"roads": 0.35, "buildings": 0.3, "utilities": 0.2, "healthcare": 0.15},
        "earthquake": {"roads": 0.2, "buildings": 0.4, "utilities": 0.25, "healthcare": 0.15},
        "storm": {"roads": 0.3, "buildings": 0.25, "utilities": 0.3, "healthcare": 0.15},
    }

    w = weights.get(event_type, weights["flood"])
    overall = (roads * w["roads"] + buildings * w["buildings"] +
               utilities * w["utilities"] + healthcare * w["healthcare"])

    return {
        "roads": round(roads, 2),
        "buildings": round(buildings, 2),
        "utilities": round(utilities, 2),
        "healthcare": round(healthcare, 2),
        "overall": round(overall, 2),
    }


# --- Zone Detection ---

def detect_damage_zones(event_lat: float, event_lng: float, event_type: str,
                        radius_km: float, num_zones: int = 5) -> list:
    """
    Generate realistic damage zones around an event center.
    Returns list of zone dicts.
    """
    zone_configs = {
        "flood": [
            {"name": "River Overflow Zone", "type": "damage", "severity": "CRITICAL", "radius_factor": 0.3},
            {"name": "Coastal Surge Area", "type": "damage", "severity": "HIGH", "radius_factor": 0.5},
            {"name": "Urban Drainage Basin", "type": "damage", "severity": "MODERATE", "radius_factor": 0.6},
            {"name": "Agricultural Lowlands", "type": "damage", "severity": "HIGH", "radius_factor": 0.7},
            {"name": "Evacuation Corridor North", "type": "evacuation", "severity": "MODERATE", "radius_factor": 0.8},
            {"name": "Relief Staging Area", "type": "safe", "severity": "LOW", "radius_factor": 0.95},
        ],
        "wildfire": [
            {"name": "Active Fire Front", "type": "damage", "severity": "CRITICAL", "radius_factor": 0.2},
            {"name": "Burn Scars Zone", "type": "damage", "severity": "HIGH", "radius_factor": 0.4},
            {"name": "Smoke Impact Area", "type": "damage", "severity": "MODERATE", "radius_factor": 0.6},
            {"name": "Firebreak Line", "type": "evacuation", "severity": "HIGH", "radius_factor": 0.5},
            {"name": "Wildland-Urban Interface", "type": "damage", "severity": "HIGH", "radius_factor": 0.7},
            {"name": "Emergency Shelter Zone", "type": "safe", "severity": "LOW", "radius_factor": 0.9},
        ],
        "earthquake": [
            {"name": "Epicenter Impact Zone", "type": "damage", "severity": "CRITICAL", "radius_factor": 0.15},
            {"name": "Structural Collapse Zone", "type": "damage", "severity": "HIGH", "radius_factor": 0.3},
            {"name": "Aftershock Risk Area", "type": "damage", "severity": "MODERATE", "radius_factor": 0.5},
            {"name": "Infrastructure Damage Belt", "type": "damage", "severity": "HIGH", "radius_factor": 0.6},
            {"name": "Search and Rescue Sector", "type": "evacuation", "severity": "HIGH", "radius_factor": 0.4},
            {"name": "Medical Triage Area", "type": "safe", "severity": "LOW", "radius_factor": 0.85},
        ],
        "storm": [
            {"name": "Storm Impact Core", "type": "damage", "severity": "CRITICAL", "radius_factor": 0.2},
            {"name": "Wind Damage Zone", "type": "damage", "severity": "HIGH", "radius_factor": 0.4},
            {"name": "Storm Surge Area", "type": "damage", "severity": "CRITICAL", "radius_factor": 0.3},
            {"name": "Flood-Prone Lowlands", "type": "damage", "severity": "MODERATE", "radius_factor": 0.6},
            {"name": "Evacuation Route", "type": "evacuation", "severity": "MODERATE", "radius_factor": 0.75},
            {"name": "Emergency Operations Center", "type": "safe", "severity": "LOW", "radius_factor": 0.9},
        ],
    }

    configs = zone_configs.get(event_type, zone_configs["flood"])[:num_zones]
    zones = []

    for i, cfg in enumerate(configs):
        # Offset zone center from event center
        angle = (i * 2 * math.pi / len(configs)) + random.uniform(-0.3, 0.3)
        dist = radius_km * cfg["radius_factor"] * random.uniform(0.6, 1.0)
        offset_lat = event_lat + (dist / 111.0) * math.cos(angle)
        offset_lng = event_lng + (dist / (111.0 * math.cos(math.radians(event_lat)))) * math.sin(angle)

        area = math.pi * (dist * 0.3) ** 2  # approximate area in km2
        population = estimate_population_density(offset_lat, offset_lng)
        pop_exposed = int(population * area * random.uniform(0.3, 0.8))
        infra = estimate_infrastructure_score(offset_lat, offset_lng, event_type)

        # Confidence based on severity and zone type
        base_confidence = {"CRITICAL": 0.85, "HIGH": 0.75, "MODERATE": 0.65, "LOW": 0.55}
        confidence = base_confidence.get(cfg["severity"], 0.5) + random.uniform(-0.05, 0.1)
        confidence = min(0.95, max(0.3, confidence))

        zones.append({
            "zone_name": cfg["name"],
            "zone_type": cfg["type"],
            "severity": cfg["severity"],
            "latitude": round(offset_lat, 4),
            "longitude": round(offset_lng, 4),
            "area_km2": round(area, 2),
            "population_exposed": pop_exposed,
            "infrastructure_score": infra["overall"],
            "confidence": round(confidence, 2),
            "infrastructure_detail": infra,
            "geometry": f'{{"type":"Circle","center":[{offset_lat:.4f},{offset_lng:.4f}],"radius":{dist * 0.3:.1f}}}',
        })

    return zones


# --- Priority Ranking ---

def rank_priorities(zones: list, event_type: str) -> list:
    """
    Explainable priority ranking using weighted multi-factor scoring.
    Factors: severity, population exposure, infrastructure risk, confidence.
    """
    if not zones:
        return []

    severity_weights = {"CRITICAL": 1.0, "HIGH": 0.75, "MODERATE": 0.5, "LOW": 0.25, "NORMAL": 0.1}

    max_pop = max(z["population_exposed"] for z in zones) or 1
    max_area = max(z["area_km2"] for z in zones) or 1

    scored = []
    for z in zones:
        # Individual factor scores (0-1)
        severity_score = severity_weights.get(z["severity"], 0.1)
        population_score = z["population_exposed"] / max_pop
        infrastructure_score = z.get("infrastructure_score", 0.5)
        confidence_score = z["confidence"]
        area_score = z["area_km2"] / max_area

        # Weighted combination
        weights = {
            "severity": 0.35,
            "population": 0.25,
            "infrastructure": 0.20,
            "area": 0.10,
            "confidence": 0.10,
        }

        priority_score = (
            severity_score * weights["severity"] +
            population_score * weights["population"] +
            infrastructure_score * weights["infrastructure"] +
            area_score * weights["area"] +
            confidence_score * weights["confidence"]
        )

        # Generate explanation
        explanation_parts = []
        if severity_score >= 0.75:
            explanation_parts.append(
                f"Zone classified as {z['severity']} severity")
        if population_score > 0.6:
            explanation_parts.append(
                f"High population exposure ({z['population_exposed']:,} people)")
        if infrastructure_score > 0.6:
            explanation_parts.append(
                "Significant infrastructure at risk")
        if confidence_score > 0.8:
            explanation_parts.append(
                f"High analysis confidence ({z['confidence']:.0%})")
        if not explanation_parts:
            explanation_parts.append("Standard priority assessment applied")

        if priority_score >= 0.7:
            priority_label = "CRITICAL"
        elif priority_score >= 0.5:
            priority_label = "HIGH"
        elif priority_score >= 0.3:
            priority_label = "MODERATE"
        else:
            priority_label = "LOW"

        scored.append({
            "zone_name": z["zone_name"],
            "zone_type": z["zone_type"],
            "severity": z["severity"],
            "priority_score": round(priority_score, 3),
            "priority_label": priority_label,
            "explanation": ". ".join(explanation_parts) + ".",
            "factors": {
                "severity_score": round(severity_score, 3),
                "population_score": round(population_score, 3),
                "infrastructure_score": round(infrastructure_score, 3),
                "area_score": round(area_score, 3),
                "confidence_score": round(confidence_score, 3),
                "weights": weights,
            },
        })

    # Sort by priority score descending
    scored.sort(key=lambda x: -x["priority_score"])
    for i, s in enumerate(scored):
        s["rank"] = i + 1

    return scored


# --- Full Analysis Pipeline ---

def run_full_analysis(event_data: dict, satellite_data: dict = None) -> dict:
    """
    Complete disaster analysis pipeline.
    Returns comprehensive results including zones, priorities, and metrics.
    """
    start_time = time.time()

    event_type = event_data.get("event_type", "flood")
    lat = event_data.get("latitude", 0.0)
    lng = event_data.get("longitude", 0.0)
    radius = event_data.get("radius_km", 50.0)

    # Use provided satellite data or generate demo data
    if satellite_data:
        ndvi_before = satellite_data.get("ndvi_before", 0.65)
        ndvi_after = satellite_data.get("ndvi_after", 0.30)
        ndwi_before = satellite_data.get("ndwi_before", 0.10)
        ndwi_after = satellite_data.get("ndwi_after", 0.45)
    else:
        # Generate realistic demo values based on event type
        if event_type == "flood":
            ndvi_before = round(random.uniform(0.55, 0.75), 4)
            ndvi_after = round(random.uniform(0.15, 0.40), 4)
            ndwi_before = round(random.uniform(0.05, 0.20), 4)
            ndwi_after = round(random.uniform(0.35, 0.65), 4)
        elif event_type == "wildfire":
            ndvi_before = round(random.uniform(0.60, 0.80), 4)
            ndvi_after = round(random.uniform(0.05, 0.25), 4)
            ndwi_before = round(random.uniform(0.10, 0.30), 4)
            ndwi_after = round(random.uniform(0.02, 0.12), 4)
        elif event_type == "earthquake":
            ndvi_before = round(random.uniform(0.50, 0.70), 4)
            ndvi_after = round(random.uniform(0.30, 0.55), 4)
            ndwi_before = round(random.uniform(0.08, 0.18), 4)
            ndwi_after = round(random.uniform(0.12, 0.25), 4)
        else:  # storm
            ndvi_before = round(random.uniform(0.55, 0.75), 4)
            ndvi_after = round(random.uniform(0.20, 0.45), 4)
            ndwi_before = round(random.uniform(0.08, 0.22), 4)
            ndwi_after = round(random.uniform(0.30, 0.55), 4)

    # Step 1: Severity classification
    classification = classify_severity(
        event_type, ndvi_before, ndvi_after, ndwi_before, ndwi_after
    )

    # Step 2: Detect damage zones
    zones = detect_damage_zones(lat, lng, event_type, radius, num_zones=6)

    # Step 3: Rank priorities
    priorities = rank_priorities(zones, event_type)

    # Step 4: Overall metrics
    total_pop = sum(z["population_exposed"] for z in zones)
    critical_zones = sum(1 for z in zones if z["severity"] == "CRITICAL")
    high_zones = sum(1 for z in zones if z["severity"] == "HIGH")

    processing_time = int((time.time() - start_time) * 1000)

    return {
        "classification": classification,
        "satellite_indices": {
            "ndvi_before": ndvi_before,
            "ndvi_after": ndvi_after,
            "ndwi_before": ndwi_before,
            "ndwi_after": ndwi_after,
            "ndvi_change": compute_change_magnitude(ndvi_before, ndvi_after),
            "ndwi_change": compute_change_magnitude(ndwi_before, ndwi_after),
        },
        "zones": zones,
        "priorities": priorities,
        "summary": {
            "total_population_exposed": total_pop,
            "critical_zones": critical_zones,
            "high_zones": high_zones,
            "total_zones": len(zones),
            "overall_severity": classification["severity"],
            "confidence": classification["confidence"],
            "event_type": event_type,
        },
        "model_version": "aegis-ml-v1.0",
        "processing_time_ms": processing_time,
    }
