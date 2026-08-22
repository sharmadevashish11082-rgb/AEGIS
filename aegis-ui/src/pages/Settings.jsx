import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../api'
import { Shield, Lock, Eye, EyeOff, AlertTriangle, CheckCircle } from 'lucide-react'
import { motion } from 'motion/react'

export default function Settings() {
  const { user, loadUser } = useAuth()
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setMsg(''); setError('')
    if (newPw !== confirmPw) { setError('New passwords do not match'); return }
    if (newPw.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      await api.changePassword(currentPw, newPw)
      setMsg('Password changed successfully')
      setCurrentPw(''); setNewPw(''); setConfirmPw('')
    } catch (err) {
      setError(err.message || 'Failed to change password')
    } finally {
      setLoading(false)
    }
  }

  const handleLogoutAll = async () => {
    setLogoutLoading(true)
    try {
      await api.logoutAll()
      setMsg('All other sessions terminated')
    } catch (err) {
      setError(err.message || 'Failed')
    } finally {
      setLogoutLoading(false)
    }
  }

  return (
    <div className="page-container" style={{ maxWidth: 700 }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 600, marginBottom: 8 }}>Security Settings</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Manage your account security and session.</p>

      {/* Account info */}
      <div className="surface" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={16} style={{ color: 'var(--accent)' }} /> Account Information
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label>Username</label>
            <div className="input" style={{ background: 'var(--bg-tertiary)', cursor: 'default' }}>{user?.username}</div>
          </div>
          <div>
            <label>Email</label>
            <div className="input" style={{ background: 'var(--bg-tertiary)', cursor: 'default' }}>{user?.email}</div>
          </div>
          <div>
            <label>Role</label>
            <div className="input" style={{ background: 'var(--bg-tertiary)', cursor: 'default' }}>
              <span className="severity-badge severity-MODERATE">{user?.role}</span>
            </div>
          </div>
          <div>
            <label>Member Since</label>
            <div className="input" style={{ background: 'var(--bg-tertiary)', cursor: 'default' }}>
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Security status */}
      <div className="surface" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Security Status</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { label: 'Account active', ok: user?.is_active },
            { label: 'Password set', ok: true },
            { label: 'Session active', ok: true },
            { label: 'Admin privileges', ok: user?.role === 'ADMIN' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}>
              {item.ok ? <CheckCircle size={14} style={{ color: 'var(--status-ok)' }} /> : <AlertTriangle size={14} style={{ color: 'var(--text-muted)' }} />}
              <span style={{ fontSize: '0.875rem' }}>{item.label}</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: item.ok ? 'var(--status-ok)' : 'var(--text-muted)' }}>
                {item.ok ? 'Yes' : 'No'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Change password */}
      <div className="surface" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={16} style={{ color: 'var(--accent)' }} /> Change Password
        </h3>

        {msg && <div role="status" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--severity-low-bg)', color: 'var(--status-ok)', fontSize: '0.8125rem', marginBottom: 12 }}>{msg}</div>}
        {error && <div role="alert" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--severity-critical-bg)', color: 'var(--severity-critical)', fontSize: '0.8125rem', marginBottom: 12 }}>{error}</div>}

        <form onSubmit={handleChangePassword}>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="current-pw">Current Password</label>
            <input id="current-pw" className="input" type="password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} required autoComplete="current-password" />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="new-pw">New Password</label>
            <input id="new-pw" className="input" type={showPw ? 'text' : 'password'} value={newPw} onChange={e => setNewPw(e.target.value)} required autoComplete="new-password" minLength={8} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label htmlFor="confirm-pw">Confirm New Password</label>
            <input id="confirm-pw" className="input" type={showPw ? 'text' : 'password'} value={confirmPw} onChange={e => setConfirmPw(e.target.value)} required autoComplete="new-password" />
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Update Password'}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPw(!showPw)}>
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              {showPw ? 'Hide' : 'Show'}
            </button>
          </div>
        </form>
      </div>

      {/* Sessions */}
      <div className="surface" style={{ padding: 20 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Sessions</h3>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 12 }}>
          Terminate all other active sessions across devices.
        </p>
        <button className="btn btn-danger" onClick={handleLogoutAll} disabled={logoutLoading}>
          {logoutLoading ? 'Processing...' : 'Log Out All Other Sessions'}
        </button>
      </div>

      {/* Privacy info */}
      <div style={{ marginTop: 20, padding: 16, borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
        <div style={{ marginBottom: 4, fontWeight: 500, color: 'var(--text-secondary)' }}>Privacy Status</div>
        Your uploaded files are processed by the AEGIS backend. Live satellite providers are accessed through the secure backend. Demo mode does not send data to external providers. Optional analytics are disabled.
      </div>
    </div>
  )
}
