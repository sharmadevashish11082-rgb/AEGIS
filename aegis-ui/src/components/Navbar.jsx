import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Shield, LogOut, Settings, User, LayoutDashboard, Map, Menu, X } from 'lucide-react'
import { useState } from 'react'

const navStyles = {
  nav: {
    height: 56,
    background: 'var(--bg-secondary)',
    borderBottom: '1px solid var(--border-subtle)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    textDecoration: 'none',
    color: 'var(--text-primary)',
    fontWeight: 600,
    fontSize: '1rem',
    letterSpacing: '0.03em',
    marginRight: 32,
  },
  logo: {
    width: 28,
    height: 28,
    background: 'var(--accent)',
    borderRadius: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontWeight: 700,
    fontSize: 14,
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-secondary)',
    textDecoration: 'none',
    fontSize: '0.875rem',
    fontWeight: 500,
    transition: 'background 0.15s, color 0.15s',
  },
  linkActive: {
    background: 'var(--bg-hover)',
    color: 'var(--text-primary)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginLeft: 'auto',
  },
  role: {
    fontSize: '0.6875rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 600,
    background: 'var(--accent-muted)',
    color: 'var(--accent)',
  },
  userMenu: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '4px 8px',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    color: 'var(--text-secondary)',
    fontSize: '0.875rem',
    transition: 'background 0.15s',
  },
}

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path) => location.pathname === path

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const NavLink = ({ to, icon: Icon, children }) => (
    <Link
      to={to}
      style={{
        ...navStyles.link,
        ...(isActive(to) ? navStyles.linkActive : {}),
      }}
      onMouseEnter={(e) => { if (!isActive(to)) e.target.style.background = 'var(--bg-hover)' }}
      onMouseLeave={(e) => { if (!isActive(to)) e.target.style.background = 'transparent' }}
    >
      <Icon size={16} />
      {children}
    </Link>
  )

  return (
    <nav style={navStyles.nav} role="navigation" aria-label="Main navigation">
      <Link to="/dashboard" style={navStyles.brand}>
        <div style={navStyles.logo}><Shield size={16} /></div>
        AEGIS
      </Link>

      <div style={navStyles.links}>
        <NavLink to="/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>
        {isAdmin && <NavLink to="/admin" icon={Settings}>Admin</NavLink>}
      </div>

      <div style={navStyles.right}>
        <span style={navStyles.role}>{user?.role}</span>
        <div
          style={navStyles.userMenu}
          onClick={() => navigate('/settings')}
          role="button"
          tabIndex={0}
          aria-label="User settings"
          onKeyDown={(e) => e.key === 'Enter' && navigate('/settings')}
        >
          <User size={16} />
          <span>{user?.display_name || user?.username}</span>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={handleLogout}
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  )
}
