import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'

export default function Terms() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <header style={{ padding: '16px 40px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', color: 'var(--text-primary)' }}>
          <div style={{ width: 28, height: 28, background: 'var(--accent)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><Shield size={14} /></div>
          <span style={{ fontWeight: 600 }}>AEGIS</span>
        </Link>
      </header>

      <main style={{ maxWidth: 700, margin: '0 auto', padding: '40px 24px 80px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 600, marginBottom: 8 }}>Terms of Service</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 32 }}>Last updated: August 2026</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9375rem' }}>
          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>1. Service Description</h2>
            <p>AEGIS (Advanced Emergency Geospatial Intelligence System) is a decision-support platform that provides disaster intelligence analysis using satellite data, machine learning classification, and geospatial analysis tools. The platform processes satellite imagery to generate damage assessments, population exposure estimates, infrastructure vulnerability scores, and priority rankings.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>2. Acceptable Use</h2>
            <p>You agree to use AEGIS only for lawful purposes related to disaster response, emergency management, and humanitarian operations. You must not use the platform to cause harm, access data without authorization, or interfere with system operations.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>3. Important Disclaimer</h2>
            <p>AEGIS is a decision-support tool. It does not replace professional emergency-management judgment, field assessments, or official government directives. Analysis results are generated from satellite data and machine learning models which may contain inaccuracies. Always verify critical decisions through independent sources and official emergency management channels.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>4. Data Responsibilities</h2>
            <p>Users are responsible for the accuracy and legality of any data they input into the platform. Satellite data analysis results are provided as-is. AEGIS does not guarantee the accuracy of ML-derived classifications, population estimates, or infrastructure assessments.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>5. Limitation of Liability</h2>
            <p>AEGIS and its operators are not liable for any damages arising from the use of analysis results, including but not limited to decisions made based on platform data, incorrect severity classifications, or incomplete damage assessments. Use the platform at your own risk and always cross-reference with official sources.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>6. Availability</h2>
            <p>We strive to maintain platform availability but do not guarantee uninterrupted service. Scheduled maintenance, external data provider outages, and circumstances beyond our control may affect availability.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>7. Changes to Service</h2>
            <p>We may update, modify, or discontinue features of the platform at any time. Significant changes will be communicated through the platform interface.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>8. Contact</h2>
            <p>For questions about these terms, contact the system administrator through the platform.</p>
          </section>
        </div>
      </main>
    </div>
  )
}
