import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const SEVERITY_COLORS = {
  CRITICAL: '#c4403c',
  HIGH: '#c47a30',
  MODERATE: '#b89a30',
  LOW: '#4a8a5c',
  NORMAL: '#6b6f82',
}

const TYPE_ICONS = {
  damage: '\u26A0',
  evacuation: '\u26D4',
  safe: '\u2714',
  infrastructure: '\u2699',
}

export default function Map({ zones = [], eventCenter = [0, 0], zoom = 7, onZoneClick, selectedZoneId }) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const layersRef = useRef([])

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return

    mapInstance.current = L.map(mapRef.current, {
      center: eventCenter,
      zoom,
      zoomControl: true,
      attributionControl: true,
    })

    // Dark basemap
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(mapInstance.current)

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [])

  // Update center when event changes
  useEffect(() => {
    if (mapInstance.current && eventCenter) {
      mapInstance.current.setView(eventCenter, zoom)
    }
  }, [eventCenter, zoom])

  // Draw zones
  useEffect(() => {
    if (!mapInstance.current) return

    // Clear old layers
    layersRef.current.forEach(l => mapInstance.current.removeLayer(l))
    layersRef.current = []

    zones.forEach(zone => {
      const color = SEVERITY_COLORS[zone.severity] || SEVERITY_COLORS.NORMAL
      const isSelected = zone.id === selectedZoneId

      // Circle zone
      const circle = L.circle([zone.latitude, zone.longitude], {
        radius: (zone.area_km2 / Math.PI) * 1000 || 5000,
        color: isSelected ? '#fff' : color,
        weight: isSelected ? 2.5 : 1.5,
        fillColor: color,
        fillOpacity: isSelected ? 0.35 : 0.2,
        dashArray: zone.zone_type === 'evacuation' ? '6, 4' : undefined,
      })

      // Popup
      const popupContent = `
        <div style="font-family: 'IBM Plex Sans', sans-serif; min-width: 180px;">
          <div style="font-weight: 600; font-size: 13px; margin-bottom: 4px;">${zone.zone_name}</div>
          <div style="font-size: 11px; color: #9498a8; margin-bottom: 8px;">${zone.zone_type.toUpperCase()}</div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
            <span style="color: #9498a8;">Severity</span>
            <span style="color: ${color}; font-weight: 600;">${zone.severity}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
            <span style="color: #9498a8;">Population</span>
            <span>${(zone.population_exposed || 0).toLocaleString()}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
            <span style="color: #9498a8;">Area</span>
            <span>${(zone.area_km2 || 0).toFixed(1)} km\u00B2</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
            <span style="color: #9498a8;">Confidence</span>
            <span>${((zone.confidence || 0) * 100).toFixed(0)}%</span>
          </div>
          <div style="margin-top: 8px; text-align: center;">
            <button onclick="window.__zoneClick && window.__zoneClick(${zone.id})"
              style="background: #4a7acb; color: #fff; border: none; padding: 4px 12px; border-radius: 4px; cursor: pointer; font-size: 11px; font-family: 'IBM Plex Sans', sans-serif;">
              View Details
            </button>
          </div>
        </div>
      `
      circle.bindPopup(popupContent, { className: 'aegis-popup' })
      circle.addTo(mapInstance.current)
      layersRef.current.push(circle)

      // Center marker
      const marker = L.circleMarker([zone.latitude, zone.longitude], {
        radius: isSelected ? 6 : 4,
        color: '#fff',
        weight: isSelected ? 2 : 1,
        fillColor: color,
        fillOpacity: 0.9,
      })
      marker.addTo(mapInstance.current)
      layersRef.current.push(marker)
    })

    // Expose zone click to popup buttons
    window.__zoneClick = (zoneId) => {
      if (onZoneClick) onZoneClick(zoneId)
    }

    return () => {
      delete window.__zoneClick
    }
  }, [zones, selectedZoneId, onZoneClick])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 500 }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      {/* Layer legend */}
      <div style={{
        position: 'absolute', bottom: 16, left: 16, zIndex: 1000,
        background: 'rgba(22, 25, 34, 0.92)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '10px 14px',
        fontSize: 11,
      }}>
        <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)', fontSize: 12 }}>Severity</div>
        {Object.entries(SEVERITY_COLORS).filter(([k]) => k !== 'NORMAL').map(([label, color]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, color: 'var(--text-secondary)' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: color, opacity: 0.8 }} />
            <span>{label}</span>
          </div>
        ))}
        <div style={{ marginTop: 8, borderTop: '1px solid var(--border-subtle)', paddingTop: 6 }}>
          <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)', fontSize: 12 }}>Zone Type</div>
          {Object.entries(TYPE_ICONS).map(([type, icon]) => (
            <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2, color: 'var(--text-secondary)' }}>
              <span>{icon}</span>
              <span style={{ textTransform: 'capitalize' }}>{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
