import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'

export default function Privacy() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <header style={{ padding: '16px 40px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', color: 'var(--text-primary)' }}>
          <div style={{ width: 28, height: 28, background: 'var(--accent)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><Shield size={14} /></div>
          <span style={{ fontWeight: 600 }}>AEGIS</span>
        </Link>
      </header>

      <main style={{ maxWidth: 700, margin: '0 auto', padding: '40px 24px 80px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 600, marginBottom: 8 }}>Privacy Policy</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 32 }}>Last updated: August 2026</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9375rem' }}>
          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Data We Collect</h2>
            <p>AEGIS collects the following types of data:</p>
            <ul style={{ marginLeft: 20, marginTop: 8 }}>
              <li>Account information (username, email, password hash)</li>
              <li>Analysis requests and results you create</li>
              <li>Session data (login timestamps, IP addresses for security)</li>
              <li>Audit logs of system actions for security monitoring</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Why We Collect It</h2>
            <p>Data is collected to provide disaster intelligence analysis, maintain account security, monitor system health, and comply with operational requirements.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Where Data Is Stored</h2>
            <p>All data is stored in encrypted databases on secure servers. Authentication credentials are hashed using industry-standard algorithms (Argon2id). Passwords are never stored in plaintext.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Data Retention</h2>
            <p>Account data is retained while your account is active. Analysis results are retained for operational reference. Session data expires after 24 hours. Audit logs are retained for 90 days for security purposes.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Third-Party Providers</h2>
            <p>In production mode, AEGIS may access satellite data through external providers (e.g., NASA FIRMS, ESA Sentinel). These requests are made server-side and your credentials are never shared with third parties. In demo mode, no external API calls are made.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Analytics</h2>
            <p>Optional analytics are disabled by default. No tracking scripts or third-party analytics tools are active in the current configuration.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Data Deletion</h2>
            <p>You may request account deletion by contacting the administrator. Upon deletion, your account data and analysis results will be permanently removed from the system.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Your Rights</h2>
            <p>You have the right to access your data, correct inaccuracies, and request deletion. Contact the system administrator through the platform to exercise these rights.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Security Measures</h2>
            <p>AEGIS implements the following security measures: encrypted data storage, secure session management, rate limiting on authentication endpoints, role-based access control, CSRF protection, and security headers on all responses.</p>
          </section>
        </div>

        <div style={{ marginTop: 40, padding: 16, borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          Note: This privacy policy describes current data practices. For production deployment, it should be reviewed by legal counsel.
        </div>
      </main>
    </div>
  )
}
