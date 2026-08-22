import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Shield, LogIn, UserPlus } from 'lucide-react'
import { motion } from 'motion/react'
import PixelSwap from '../components/PixelSwap'

function LoginForm({ onSwitch, error, setError, loading, onSubmit }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(username, password)
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--accent)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', margin: '0 auto 16px',
          }}>
            <Shield size={24} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Sign in to AEGIS</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 4 }}>
            Access the disaster intelligence platform
          </p>
        </div>

        <form onSubmit={handleSubmit} className="surface" style={{ padding: 24 }}>
          {error && (
            <div role="alert" style={{
              padding: '10px 14px', borderRadius: 'var(--radius-md)',
              background: 'var(--severity-critical-bg)', color: 'var(--severity-critical)',
              fontSize: '0.8125rem', marginBottom: 16,
            }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="username">Username or Email</label>
            <input
              id="username"
              className="input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username or email"
              required
              autoComplete="username"
              autoFocus
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={loading}
          >
            <LogIn size={16} />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            No account?{' '}
            <button
              type="button"
              onClick={onSwitch}
              style={{
                fontWeight: 500, background: 'none', border: 'none', color: 'var(--accent)',
                cursor: 'pointer', fontSize: 'inherit', padding: 0,
              }}
            >
              Create one
            </button>
          </div>
        </form>

        <div className="surface" style={{ padding: 16, marginTop: 16, fontSize: '0.8125rem' }}>
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Demo Mode</div>
          <div style={{ color: 'var(--text-muted)' }}>
            Register a new account to access the platform. Demo events are pre-loaded with satellite data.
          </div>
        </div>
      </div>
    </div>
  )
}

function RegisterForm({ onSwitch, error, setError, loading, onSubmit }) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    onSubmit(username, email, password)
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--accent)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', margin: '0 auto 16px',
          }}>
            <Shield size={24} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Create your AEGIS account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 4 }}>
            Join the disaster intelligence platform
          </p>
        </div>

        <form onSubmit={handleSubmit} className="surface" style={{ padding: 24 }}>
          {error && (
            <div role="alert" style={{
              padding: '10px 14px', borderRadius: 'var(--radius-md)',
              background: 'var(--severity-critical-bg)', color: 'var(--severity-critical)',
              fontSize: '0.8125rem', marginBottom: 16,
            }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="reg-username">Username</label>
            <input
              id="reg-username"
              className="input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
              required
              autoComplete="username"
              autoFocus
              minLength={3}
              maxLength={40}
              pattern="[a-zA-Z0-9_]{3,40}"
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              autoComplete="email"
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              autoComplete="new-password"
              minLength={8}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              className="input"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat password"
              required
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={loading}
          >
            <UserPlus size={16} />
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitch}
              style={{
                fontWeight: 500, background: 'none', border: 'none', color: 'var(--accent)',
                cursor: 'pointer', fontSize: 'inherit', padding: 0,
              }}
            >
              Sign in
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Auth({ initialView = 'login' }) {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [view, setView] = useState(initialView)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (username, password) => {
    setError('')
    setLoading(true)
    try {
      await login(username, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (username, email, password) => {
    setError('')
    setLoading(true)
    try {
      await register(username, email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', padding: 24,
    }}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ width: '100%', maxWidth: 400 }}
      >
        <PixelSwap
          trigger="manual"
          active={view === 'register'}
          onActiveChange={(active) => {
            setView(active ? 'register' : 'login')
            setError('')
          }}
          pattern="diagonal"
          pixelSize={32}
          pixelRadius={4}
          pixelScale={0.15}
          duration={1200}
          pixelDuration={400}
          aspectRatio="auto"
          style={{
            minHeight: 480,
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
          }}
          firstContent={
            <LoginForm
              onSwitch={() => setView('register')}
              error={error}
              setError={setError}
              loading={loading}
              onSubmit={handleLogin}
            />
          }
          secondContent={
            <RegisterForm
              onSwitch={() => setView('login')}
              error={error}
              setError={setError}
              loading={loading}
              onSubmit={handleRegister}
            />
          }
        />
      </motion.div>
    </div>
  )
}
