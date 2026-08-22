import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../contexts/AuthContext'
import { MapPin, Activity, AlertTriangle, Satellite, ArrowRight, Clock, Shield } from 'lucide-react'
import { StatSkeleton, TableSkeleton } from '../components/SkeletonLoader'
import { motion } from 'motion/react'

const EVENT_ICONS = { flood: '💧', wildfire: '🔥', earthquake: '⚡', storm: '🌀' }
const EVENT_TYPE_LABELS = { flood: 'Flood', wildfire: 'Wildfire', earthquake: 'Earthquake', storm: 'Storm' }

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = async () => {
    try {
      const data = await api.getEvents()
      setEvents(data.events || [])
      // Compute stats
      const evts = data.events || []
      setStats({
        total: evts.length,
        critical: evts.filter(e => e.severity === 'CRITICAL').length,
        active: evts.filter(e => e.status === 'ACTIVE').length,
        types: [...new Set(evts.map(e => e.event_type))].length,
      })
    } catch (err) {
      console.error('Failed to load events:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRunAnalysis = async (eventId) => {
    try {
      navigate(`/analysis/${eventId}`)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 600 }}>Disaster Monitor</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 4 }}>
            Active disaster events and analysis status
          </p>
        </div>
      </div>

      {/* Stats row */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
          {[1, 2, 3, 4].map(i => <StatSkeleton key={i} />)}
        </div>
      ) : stats && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}
        >
          {[
            { label: 'Total Events', value: stats.total, icon: MapPin, color: 'var(--accent)' },
            { label: 'Active Events', value: stats.active, icon: Activity, color: 'var(--status-info)' },
            { label: 'Critical Alerts', value: stats.critical, icon: AlertTriangle, color: 'var(--severity-critical)' },
            { label: 'Disaster Types', value: stats.types, icon: Satellite, color: 'var(--text-secondary)' },
          ].map((s, i) => (
            <div key={i} className="surface" style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <s.icon size={16} style={{ color: s.color }} />
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{s.label}</span>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
                {s.value}
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Event list */}
      <div className="surface" style={{ overflow: 'hidden' }}>
        <div style={{
          padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Active Disaster Events</h3>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            {events.length} event{events.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div style={{ padding: 20 }}><TableSkeleton rows={5} /></div>
        ) : events.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            No events found. Create one to begin analysis.
          </div>
        ) : (
          <div>
            {/* Table header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 120px',
              padding: '10px 20px', borderBottom: '1px solid var(--border-subtle)',
              fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase',
              letterSpacing: '0.06em', fontWeight: 600,
            }}>
              <span>Event</span>
              <span>Type</span>
              <span>Severity</span>
              <span>Location</span>
              <span>Start Date</span>
              <span style={{ textAlign: 'right' }}>Action</span>
            </div>

            {events.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
                style={{
                  display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 120px',
                  padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)',
                  alignItems: 'center', transition: 'background 0.15s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                onClick={() => handleRunAnalysis(event.id)}
              >
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{event.event_name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {event.description?.substring(0, 60)}...
                  </div>
                </div>
                <div>
                  <span className="event-type-badge">
                    {EVENT_TYPE_LABELS[event.event_type] || event.event_type}
                  </span>
                </div>
                <div>
                  <span className={`severity-badge severity-${event.severity}`}>
                    {event.severity}
                  </span>
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  <div>{event.latitude?.toFixed(2)}, {event.longitude?.toFixed(2)}</div>
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={12} />
                  {event.start_date ? new Date(event.start_date).toLocaleDateString() : 'N/A'}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={(e) => { e.stopPropagation(); handleRunAnalysis(event.id) }}
                  >
                    Analyze
                    <ArrowRight size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
