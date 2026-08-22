import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'
import Map from '../components/Map'
import { PrioritySkeleton } from '../components/SkeletonLoader'
import {
  ArrowLeft, Play, Users, MapPin, Database, Shield, AlertTriangle,
  Activity, Eye, Layers, Satellite, CheckCircle2, Loader2, Clock
} from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'

const SEVERITY_COLORS = {
  CRITICAL: 'var(--severity-critical)',
  HIGH: 'var(--severity-high)',
  MODERATE: 'var(--severity-moderate)',
  LOW: 'var(--severity-low)',
  NORMAL: 'var(--severity-normal)',
}

const ANALYSIS_STEPS = [
  { id: 'fetch', label: 'Fetching satellite data', icon: Satellite, duration: 800 },
  { id: 'ndvi', label: 'Computing NDVI indices', icon: Activity, duration: 600 },
  { id: 'ndwi', label: 'Computing NDWI indices', icon: Activity, duration: 600 },
  { id: 'classify', label: 'ML severity classification', icon: Shield, duration: 1000 },
  { id: 'zones', label: 'Detecting damage zones', icon: MapPin, duration: 700 },
  { id: 'population', label: 'Estimating population exposure', icon: Users, duration: 500 },
  { id: 'priority', label: 'Ranking priorities', icon: Layers, duration: 600 },
  { id: 'complete', label: 'Analysis complete', icon: CheckCircle2, duration: 200 },
]

export default function Analysis() {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [selectedZone, setSelectedZone] = useState(null)
  const [currentStep, setCurrentStep] = useState(-1)
  const [completedSteps, setCompletedSteps] = useState([])
  const [progress, setProgress] = useState(0)
  const stepTimers = useRef([])

  useEffect(() => { loadEvent(); return () => stepTimers.current.forEach(clearTimeout) }, [eventId])

  const loadEvent = async () => {
    try {
      const data = await api.getEvent(eventId)
      setEvent(data.event)
      await runAnalysis()
    } catch (err) {
      console.error(err)
      setLoading(false)
    }
  }

  const runAnalysis = async () => {
    setAnalyzing(true)
    setProgress(0)
    setCurrentStep(-1)
    setCompletedSteps([])

    // Animate through steps
    let totalDelay = 0
    ANALYSIS_STEPS.forEach((step, i) => {
      const startTimer = setTimeout(() => {
        setCurrentStep(i)
        setProgress(Math.round(((i) / ANALYSIS_STEPS.length) * 100))
      }, totalDelay)
      stepTimers.current.push(startTimer)
      totalDelay += step.duration

      const completeTimer = setTimeout(() => {
        setCompletedSteps(prev => [...prev, step.id])
      }, totalDelay)
      stepTimers.current.push(completeTimer)
    })

    try {
      const data = await api.runAnalysis(eventId)
      setAnalysis(data.results || data)
      setProgress(100)
      setCurrentStep(ANALYSIS_STEPS.length)
    } catch (err) {
      console.error(err)
    } finally {
      stepTimers.current.forEach(clearTimeout)
      stepTimers.current = []
      setAnalyzing(false)
      setLoading(false)
    }
  }

  const zones = analysis?.zones || []
  const priorities = analysis?.priorities || []
  const summary = analysis?.summary || {}
  const satellite = analysis?.satellite_indices || {}
  const classification = analysis?.classification || {}

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px)' }}>
      {/* Top bar */}
      <div style={{
        padding: '10px 20px', borderBottom: '1px solid var(--border-subtle)',
        display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-secondary)',
        flexShrink: 0,
      }}>
        <Link to="/dashboard" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> Events</Link>
        <div style={{ width: 1, height: 20, background: 'var(--border-subtle)' }} />
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>{event?.event_name || 'Loading...'}</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 }}>
            {event && <span className={`severity-badge severity-${event.severity}`}>{event.severity}</span>}
            {event && <span className="event-type-badge">{event.event_type}</span>}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          {analyzing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 140, height: 4, borderRadius: 2, background: 'var(--bg-surface)', overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', background: 'var(--accent)', borderRadius: 2 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {Math.round(progress)}%
              </span>
            </div>
          )}
          {!analysis && !analyzing && (
            <button className="btn btn-primary btn-sm" onClick={runAnalysis}><Play size={14} /> Run Analysis</button>
          )}
        </div>
      </div>

      {/* Analysis progress overlay */}
      <AnimatePresence>
        {analyzing && !analysis && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute', inset: 0, top: 56, zIndex: 50,
              background: 'var(--bg-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <div style={{ maxWidth: 480, width: '100%', padding: 24 }}>
              {/* Overall progress */}
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <motion.div
                  animate={{ rotate: analyzing ? 360 : 0 }}
                  transition={{ duration: 2, repeat: analyzing ? Infinity : 0, ease: 'linear' }}
                  style={{ display: 'inline-block', marginBottom: 12 }}
                >
                  <Loader2 size={32} style={{ color: 'var(--accent)' }} />
                </motion.div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 4 }}>Running Analysis</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{event?.event_name}</p>
              </div>

              {/* Progress bar */}
              <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-surface)', overflow: 'hidden', marginBottom: 24 }}>
                <motion.div
                  style={{ height: '100%', borderRadius: 3, background: 'var(--accent)' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* Steps */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {ANALYSIS_STEPS.map((step, i) => {
                  const isCompleted = completedSteps.includes(step.id)
                  const isCurrent = currentStep === i
                  const isPending = !isCompleted && !isCurrent

                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: i * 0.03 }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '8px 12px', borderRadius: 'var(--radius-md)',
                        background: isCurrent ? 'var(--accent-muted)' : 'transparent',
                        opacity: isPending ? 0.35 : 1,
                        transition: 'background 0.2s, opacity 0.2s',
                      }}
                    >
                      <div style={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {isCompleted ? (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400 }}>
                            <CheckCircle2 size={16} style={{ color: 'var(--status-ok)' }} />
                          </motion.div>
                        ) : isCurrent ? (
                          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                            <Loader2 size={16} style={{ color: 'var(--accent)' }} />
                          </motion.div>
                        ) : (
                          <step.icon size={14} style={{ color: 'var(--text-muted)' }} />
                        )}
                      </div>
                      <span style={{
                        fontSize: '0.8125rem',
                        color: isCompleted ? 'var(--text-primary)' : isCurrent ? 'var(--accent)' : 'var(--text-muted)',
                        fontWeight: isCurrent ? 500 : 400,
                      }}>
                        {step.label}
                      </span>
                      {isCompleted && (
                        <span style={{ marginLeft: 'auto', fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                          done
                        </span>
                      )}
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content: Map + Side panel */}
      {!analyzing && (
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Map */}
          <div style={{ flex: 1, position: 'relative' }}>
            <Map
              zones={zones}
              eventCenter={[event?.latitude || 0, event?.longitude || 0]}
              zoom={8}
              onZoneClick={(id) => setSelectedZone(zones.find(z => z.id === id))}
              selectedZoneId={selectedZone?.id}
            />
            {summary.total_population_exposed > 0 && (
              <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 1000, display: 'flex', gap: 8 }}>
                <StatChip icon={Users} label="Population" value={summary.total_population_exposed?.toLocaleString()} />
                <StatChip icon={Layers} label="Zones" value={summary.total_zones} />
                <StatChip icon={AlertTriangle} label="Critical" value={summary.critical_zones} color="var(--severity-critical)" />
              </div>
            )}
          </div>

          {/* Side panel */}
          <div style={{ width: 360, borderLeft: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)', overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
            {/* Priorities */}
            {priorities.length > 0 ? (
              <div style={{ padding: 16 }}>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Shield size={14} style={{ color: 'var(--accent)' }} /> Priority Ranking
                </h3>
                {priorities.map((p, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.05 }}
                    style={{
                      padding: 12, marginBottom: 8, borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      background: selectedZone?.zone_name === p.zone_name ? 'var(--bg-hover)' : 'var(--bg-tertiary)',
                      cursor: 'pointer',
                      borderLeft: `3px solid ${SEVERITY_COLORS[p.severity] || 'var(--border-medium)'}`,
                    }}
                    onClick={() => { const z = zones.find(z => z.zone_name === p.zone_name); if (z) setSelectedZone(z) }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{
                          width: 22, height: 22, borderRadius: '50%', fontSize: '0.75rem', fontWeight: 700,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: 'var(--bg-surface)', color: 'var(--text-secondary)',
                        }}>{p.rank}</span>
                        <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{p.zone_name}</span>
                      </div>
                      <span className={`severity-badge severity-${p.priority_label}`}>{p.priority_label}</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>{p.explanation}</p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {p.factors && Object.entries(p.factors).filter(([k]) => !k.startsWith('weights')).map(([k, v]) => (
                        <span key={k} style={{ fontSize: '0.625rem', padding: '2px 6px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', color: 'var(--text-muted)' }}>
                          {k.replace('_score', '')}: {(v * 100).toFixed(0)}%
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div style={{ padding: 16 }}><PrioritySkeleton /></div>
            )}

            {/* Satellite data */}
            {satellite.ndvi_before !== undefined && (
              <div style={{ padding: 16, borderTop: '1px solid var(--border-subtle)' }}>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Database size={14} style={{ color: 'var(--accent)' }} /> Satellite Indices
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <IndexCard label="NDVI Before" value={satellite.ndvi_before} color={satellite.ndvi_before > 0.4 ? 'var(--status-ok)' : 'var(--severity-moderate)'} />
                  <IndexCard label="NDVI After" value={satellite.ndvi_after} color={satellite.ndvi_after > 0.4 ? 'var(--status-ok)' : 'var(--severity-critical)'} />
                  <IndexCard label="NDWI Before" value={satellite.ndwi_before} color="var(--status-info)" />
                  <IndexCard label="NDWI After" value={satellite.ndwi_after} color={satellite.ndwi_after > 0.3 ? 'var(--severity-high)' : 'var(--status-info)'} />
                </div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <ChangeIndicator label="NDVI Change" before={satellite.ndvi_before} after={satellite.ndvi_after} />
                  <ChangeIndicator label="NDWI Change" before={satellite.ndwi_before} after={satellite.ndwi_after} />
                </div>
                {classification.confidence && (
                  <div className="surface" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Analysis Confidence</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)' }}>{(classification.confidence * 100).toFixed(0)}%</span>
                    </div>
                    <div style={{ height: 4, borderRadius: 2, background: 'var(--bg-surface)', overflow: 'hidden' }}>
                      <motion.div
                        style={{ height: '100%', borderRadius: 2, background: 'var(--accent)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${classification.confidence * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                      />
                    </div>
                    {classification.factors?.length > 0 && (
                      <div style={{ marginTop: 8 }}>
                        {classification.factors.map((f, i) => (
                          <div key={i} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Activity size={10} /> {f}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Zone detail modal */}
      {selectedZone && (
        <ZoneDetail zone={selectedZone} priorities={priorities} onClose={() => setSelectedZone(null)} />
      )}
    </div>
  )
}

function ZoneDetail({ zone, priorities, onClose }) {
  const priority = priorities.find(p => p.zone_name === zone.zone_name)
  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-label="Zone detail">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="modal-content" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{zone.zone_name}</h3>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <span className={`severity-badge severity-${zone.severity}`}>{zone.severity}</span>
              <span className="event-type-badge">{zone.zone_type}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close dialog">✕</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <DetailStat label="Population Exposed" value={zone.population_exposed?.toLocaleString()} icon={Users} />
          <DetailStat label="Area" value={`${zone.area_km2?.toFixed(1)} km\u00B2`} icon={MapPin} />
          <DetailStat label="Infrastructure" value={`${(zone.infrastructure_score * 100).toFixed(0)}%`} icon={Database} />
          <DetailStat label="Confidence" value={`${(zone.confidence * 100).toFixed(0)}%`} icon={Eye} />
        </div>
        {zone.metadata_json && Object.keys(zone.metadata_json).length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 8 }}>Infrastructure Detail</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8 }}>
              {Object.entries(zone.metadata_json).filter(([, v]) => typeof v === 'number').map(([k, v]) => (
                <div key={k} className="surface" style={{ padding: 8, textAlign: 'center' }}>
                  <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>{k}</div>
                  <div style={{ fontSize: '1rem', fontWeight: 600 }}>{(v * 100).toFixed(0)}%</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {priority && (
          <div className="surface" style={{ padding: 12, marginBottom: 16 }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 6 }}>Prioritization Explanation</h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{priority.explanation}</p>
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {priority.factors && Object.entries(priority.factors).filter(([k]) => !k.startsWith('weights')).map(([k, v]) => (
                <span key={k} style={{ fontSize: '0.6875rem', padding: '2px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
                  {k.replace(/_/g, ' ')}: {(v * 100).toFixed(0)}%
                </span>
              ))}
            </div>
          </div>
        )}
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
          <MapPin size={12} /> Coordinates: {zone.latitude?.toFixed(4)}, {zone.longitude?.toFixed(4)}
        </div>
      </motion.div>
    </div>
  )
}

function StatChip({ icon: Icon, label, value, color }) {
  return (
    <div style={{
      background: 'rgba(22, 25, 34, 0.92)', border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)', padding: '6px 10px', display: 'flex',
      alignItems: 'center', gap: 6, fontSize: '0.75rem',
    }}>
      <Icon size={12} style={{ color: color || 'var(--accent)' }} />
      <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{value}</span>
    </div>
  )
}

function IndexCard({ label, value, color }) {
  return (
    <div className="surface" style={{ padding: 10, textAlign: 'center' }}>
      <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4, letterSpacing: '0.04em' }}>{label}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: 700, color: color || 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
        {value?.toFixed(4) || '0.0000'}
      </div>
    </div>
  )
}

function ChangeIndicator({ label, before, after }) {
  const change = after - before
  return (
    <div className="surface" style={{ padding: 8, flex: 1 }}>
      <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
      <span style={{
        fontSize: '0.875rem', fontWeight: 600,
        color: change > 0 ? 'var(--severity-critical)' : 'var(--status-ok)',
        fontFamily: 'var(--font-mono)',
      }}>
        {change > 0 ? '+' : ''}{change.toFixed(4)}
      </span>
    </div>
  )
}

function DetailStat({ label, value, icon: Icon }) {
  return (
    <div className="surface" style={{ padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
        <Icon size={12} style={{ color: 'var(--text-muted)' }} />
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</span>
      </div>
      <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{value}</div>
    </div>
  )
}
