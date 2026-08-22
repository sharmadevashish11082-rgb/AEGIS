import { Link } from 'react-router-dom'
import { Shield, Satellite, Activity, ArrowRight, Map, Database, Layers, Eye } from 'lucide-react'
import { motion } from 'motion/react'

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 40px', borderBottom: '1px solid var(--border-subtle)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, background: 'var(--accent)', borderRadius: 4,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
          }}>
            <Shield size={18} />
          </div>
          <span style={{ fontWeight: 600, fontSize: '1.125rem', letterSpacing: '0.03em' }}>AEGIS</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/terms" className="btn btn-ghost btn-sm">Terms</Link>
          <Link to="/privacy" className="btn btn-ghost btn-sm">Privacy</Link>
          <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </header>

      {/* Hero */}
      <section style={{
        maxWidth: 900, margin: '0 auto', padding: '80px 40px 60px', textAlign: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 'var(--radius-md)',
            background: 'var(--accent-muted)', color: 'var(--accent)',
            fontSize: '0.8125rem', fontWeight: 500, marginBottom: 24,
          }}>
            <Activity size={14} />
            Disaster Intelligence Platform
          </div>

          <h1 style={{
            fontSize: '3.5rem', fontWeight: 700, lineHeight: 1.1,
            letterSpacing: '-0.03em', marginBottom: 16,
          }}>
            AEGIS
          </h1>
          <h2 style={{
            fontSize: '1.75rem', fontWeight: 400, color: 'var(--text-secondary)',
            lineHeight: 1.3, marginBottom: 12,
          }}>
            Rapid Disaster Intelligence
          </h2>
          <p style={{
            fontSize: '1.125rem', color: 'var(--text-muted)', maxWidth: 580,
            margin: '0 auto 40px', lineHeight: 1.6,
          }}>
            From satellite data to actionable disaster intelligence.
            Real-time analysis, explainable AI, and operational decision support.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              Start Analysis
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              View Demo
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Demo Preview */}
      <section style={{
        maxWidth: 1100, margin: '0 auto', padding: '0 40px 60px',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
          }}
        >
          {/* Toolbar mockup */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 16px', borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-tertiary)',
          }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--severity-critical)', opacity: 0.7 }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--severity-moderate)', opacity: 0.7 }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--status-ok)', opacity: 0.7 }} />
            <span style={{ marginLeft: 12, fontSize: '0.75rem', color: 'var(--text-muted)' }}>aegis.gov/disaster/analysis</span>
          </div>

          {/* Dashboard mockup */}
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', minHeight: 400 }}>
            {/* Sidebar */}
            <div style={{
              borderRight: '1px solid var(--border-subtle)', padding: 16,
              background: 'var(--bg-tertiary)',
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, fontWeight: 600 }}>
                Priority Zones
              </div>
              {[
                { name: 'River Overflow Zone', severity: 'CRITICAL', pop: '12,450' },
                { name: 'Coastal Surge Area', severity: 'HIGH', pop: '8,200' },
                { name: 'Urban Drainage Basin', severity: 'MODERATE', pop: '5,100' },
                { name: 'Agricultural Lowlands', severity: 'HIGH', pop: '3,800' },
              ].map((z, i) => (
                <div key={i} style={{
                  padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  background: i === 0 ? 'var(--severity-critical-bg)' : 'transparent',
                  borderLeft: i === 0 ? '2px solid var(--severity-critical)' : '2px solid transparent',
                  marginBottom: 4,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span className={`severity-badge severity-${z.severity}`} style={{ fontSize: '0.625rem', padding: '1px 5px' }}>
                      {z.severity}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-primary)' }}>{z.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{z.pop} people exposed</div>
                </div>
              ))}
            </div>

            {/* Map area */}
            <div style={{ position: 'relative', background: '#0c0e14' }}>
              {/* Map grid pattern */}
              <div style={{
                position: 'absolute', inset: 0, opacity: 0.08,
                backgroundImage: `
                  linear-gradient(var(--accent) 1px, transparent 1px),
                  linear-gradient(90deg, var(--accent) 1px, transparent 1px)
                `,
                backgroundSize: '40px 40px',
              }} />
              {/* Zone circles */}
              {[
                { x: '45%', y: '40%', size: 80, color: 'var(--severity-critical)' },
                { x: '55%', y: '35%', size: 55, color: 'var(--severity-high)' },
                { x: '40%', y: '55%', size: 45, color: 'var(--severity-moderate)' },
                { x: '60%', y: '50%', size: 35, color: 'var(--severity-high)' },
                { x: '35%', y: '35%', size: 30, color: 'var(--severity-low)' },
              ].map((z, i) => (
                <div key={i} style={{
                  position: 'absolute', left: z.x, top: z.y,
                  width: z.size, height: z.size, borderRadius: '50%',
                  border: `2px solid ${z.color}`,
                  background: `${z.color}22`,
                  transform: 'translate(-50%, -50%)',
                }} />
              ))}
              {/* Center marker */}
              <div style={{
                position: 'absolute', left: '48%', top: '42%',
                transform: 'translate(-50%, -50%)',
                width: 10, height: 10, borderRadius: '50%',
                background: '#fff', border: '2px solid var(--accent)',
                boxShadow: '0 0 12px rgba(74, 122, 203, 0.5)',
              }} />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Capabilities */}
      <section style={{
        maxWidth: 1000, margin: '0 auto', padding: '40px 40px 80px',
      }}>
        <div style={{ textAlign: 'margin-bottom: 40px', marginBottom: 40 }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8 }}>Platform Capabilities</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Operational disaster intelligence from satellite data
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { icon: Satellite, title: 'Satellite Analysis', desc: 'NDVI and NDWI index computation from Sentinel-2 imagery' },
            { icon: Activity, title: 'ML Classification', desc: 'Automated severity assessment with explainable factors' },
            { icon: Map, title: 'Interactive Mapping', desc: 'Geospatial zone visualization with damage assessment layers' },
            { icon: Layers, title: 'Priority Ranking', desc: 'Multi-factor prioritization with transparent scoring' },
            { icon: Database, title: 'Infrastructure Data', desc: 'Roads, buildings, utilities, healthcare facility assessment' },
            { icon: Eye, title: 'Confidence Metrics', desc: 'Analysis confidence and data quality indicators' },
          ].map((cap, i) => (
            <div key={i} style={{
              padding: 20, borderRadius: 'var(--radius-lg)',
              background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)',
            }}>
              <cap.icon size={20} style={{ color: 'var(--accent)', marginBottom: 10 }} />
              <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 6 }}>{cap.title}</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{cap.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-subtle)', padding: '20px 40px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        color: 'var(--text-muted)', fontSize: '0.8125rem',
      }}>
        <span>AEGIS Decision Support System. Not a replacement for professional emergency management judgment.</span>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  )
}
