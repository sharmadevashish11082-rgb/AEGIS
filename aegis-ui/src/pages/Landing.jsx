import { Link } from 'react-router-dom'
import { Shield, Satellite, Activity, ArrowRight, Map, Database, Layers, Eye } from 'lucide-react'
import { motion } from 'motion/react'
import FloatingLines from '../components/FloatingLines'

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

      {/* Hero with FloatingLines background */}
      <section style={{
        maxWidth: 900, margin: '0 auto', padding: '80px 40px 60px', textAlign: 'center', position: 'relative',
      }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          <FloatingLines
            enabledWaves={['middle', 'bottom']}
            lineCount={[8, 12]}
            lineDistance={[6, 4]}
            animationSpeed={0.6}
            interactive={false}
            parallax={false}
            bendStrength={0}
            linesGradient={['#1a365d', '#2a4a7f', '#4a7ab5']}
            mixBlendMode="soft-light"
          />
        </div>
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
            color: '#ffffff', textShadow: '0 2px 8px rgba(0,0,0,0.6)',
          }}>
            AEGIS
          </h1>
          <h2 style={{
            fontSize: '1.75rem', fontWeight: 400, color: '#c8ccd8',
            lineHeight: 1.3, marginBottom: 12,
            textShadow: '0 1px 6px rgba(0,0,0,0.5)',
          }}>
            Rapid Disaster Intelligence
          </h2>
          <p style={{
            fontSize: '1.125rem', color: '#c8ccd8', maxWidth: 580,
            margin: '0 auto 40px', lineHeight: 1.6,
            textShadow: '0 1px 6px rgba(0,0,0,0.5)',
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
