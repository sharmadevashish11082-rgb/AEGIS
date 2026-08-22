import { useState, useEffect } from 'react'
import { api } from '../api'
import { TableSkeleton } from '../components/SkeletonLoader'
import { Users, Shield, Activity, AlertTriangle, Database, Clock, Eye } from 'lucide-react'
import { motion } from 'motion/react'

const ROLES = ['USER', 'ANALYST', 'ADMIN']

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview')
  const [security, setSecurity] = useState(null)
  const [users, setUsers] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    try {
      const [sec, usr, logs] = await Promise.all([
        api.getSecurity(),
        api.getUsers(),
        api.getAuditLogs(50),
      ])
      setSecurity(sec)
      setUsers(usr.users || [])
      setAuditLogs(logs.logs || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.updateUserRole(userId, newRole)
      setUsers(u => u.map(user => user.id === userId ? { ...user, role: newRole } : user))
    } catch (err) { alert(err.message) }
  }

  const handleDeactivate = async (userId) => {
    if (!confirm('Deactivate this user?')) return
    try {
      await api.deactivateUser(userId)
      setUsers(u => u.map(user => user.id === userId ? { ...user, is_active: false } : user))
    } catch (err) { alert(err.message) }
  }

  return (
    <div className="page-container">
      <h1 style={{ fontSize: '1.75rem', fontWeight: 600, marginBottom: 8 }}>Admin Dashboard</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>System management and security overview</p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 0 }}>
        {['overview', 'users', 'audit'].map(t => (
          <button key={t} className="btn btn-ghost btn-sm" onClick={() => setTab(t)}
            style={{ borderBottom: '2px solid', borderColor: tab === t ? 'var(--accent)' : 'transparent', borderRadius: 0, textTransform: 'capitalize', marginBottom: -1 }}>
            {t === 'overview' ? 'Security Overview' : t === 'users' ? 'User Management' : 'Audit Logs'}
          </button>
        ))}
      </div>

      {loading ? <TableSkeleton rows={8} /> : (
        <>
          {tab === 'overview' && security && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                {[
                  { label: 'Active Users', value: security.active_users, icon: Users, color: 'var(--accent)' },
                  { label: 'Failed Logins (24h)', value: security.failed_logins_24h, icon: AlertTriangle, color: security.failed_logins_24h > 0 ? 'var(--severity-high)' : 'var(--status-ok)' },
                  { label: 'Active Sessions', value: security.active_sessions, icon: Activity, color: 'var(--status-info)' },
                  { label: 'Total Analyses', value: security.total_analyses, icon: Database, color: 'var(--text-secondary)' },
                ].map((s, i) => (
                  <div key={i} className="surface" style={{ padding: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <s.icon size={16} style={{ color: s.color }} />
                      <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{s.label}</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 700 }}>{s.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="surface" style={{ padding: 16 }}>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 12 }}>System Health</h3>
                  {[
                    { label: 'System', status: security.system_health },
                    { label: 'Database', status: security.database_health },
                  ].map((h, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.875rem' }}>{h.label}</span>
                      <span style={{ fontSize: '0.875rem', color: h.status === 'operational' ? 'var(--status-ok)' : 'var(--severity-critical)', fontWeight: 500, textTransform: 'uppercase' }}>{h.status}</span>
                    </div>
                  ))}
                </div>
                <div className="surface" style={{ padding: 16 }}>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 12 }}>Security Metrics</h3>
                  {[
                    { label: 'Failed Logins (7d)', value: security.failed_logins_7d },
                    { label: 'Rate Limit Events', value: security.rate_limit_events },
                    { label: 'Analyses (24h)', value: security.analyses_24h },
                    { label: 'Total Events', value: security.total_events },
                  ].map((m, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.875rem' }}>{m.label}</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'users' && (
            <div className="surface" style={{ overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 120px', padding: '10px 20px', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                <span>Username</span><span>Email</span><span>Role</span><span>Status</span><span>Last Login</span><span>Actions</span>
              </div>
              {users.map(u => (
                <div key={u.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 120px', padding: '12px 20px', borderBottom: '1px solid var(--border-subtle)', alignItems: 'center', fontSize: '0.875rem' }}>
                  <span style={{ fontWeight: 500 }}>{u.username}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{u.email}</span>
                  <span>
                    <select className="input" value={u.role} onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8125rem' }}>
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </span>
                  <span style={{ color: u.is_active ? 'var(--status-ok)' : 'var(--severity-critical)', fontSize: '0.8125rem' }}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    {u.last_login ? new Date(u.last_login).toLocaleDateString() : 'Never'}
                  </span>
                  <span>
                    {u.is_active && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeactivate(u.id)}>
                        Deactivate
                      </button>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === 'audit' && (
            <div className="surface" style={{ overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr 1fr', padding: '10px 20px', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                <span>Time</span><span>Action</span><span>Resource</span><span>Result</span><span>IP</span><span>User ID</span>
              </div>
              {auditLogs.map(log => (
                <div key={log.id} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr 1fr', padding: '10px 20px', borderBottom: '1px solid var(--border-subtle)', alignItems: 'center', fontSize: '0.8125rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                    {log.created_at ? new Date(log.created_at).toLocaleString() : 'N/A'}
                  </span>
                  <span style={{ fontWeight: 500 }}>{log.action}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{log.resource_type}/{log.resource_id}</span>
                  <span style={{ color: log.result === 'success' ? 'var(--status-ok)' : log.result === 'denied' ? 'var(--severity-high)' : 'var(--severity-critical)' }}>
                    {log.result}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{log.ip_address}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{log.user_id || 'system'}</span>
                </div>
              ))}
              {auditLogs.length === 0 && (
                <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No audit logs recorded yet.</div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
