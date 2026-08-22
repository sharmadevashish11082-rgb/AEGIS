import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('aegis_token')
    if (!token) {
      setLoading(false)
      return
    }
    try {
      const data = await api.me()
      setUser(data.user)
    } catch {
      localStorage.removeItem('aegis_token')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = async (username, password) => {
    const data = await api.login(username, password)
    localStorage.setItem('aegis_token', data.token)
    setUser(data.user)
    return data.user
  }

  const register = async (username, email, password) => {
    const data = await api.register(username, email, password)
    localStorage.setItem('aegis_token', data.token)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    try { await api.logout() } catch {}
    localStorage.removeItem('aegis_token')
    setUser(null)
  }

  const hasPermission = (perm) => {
    if (!user) return false
    const perms = {
      USER: ['view_events', 'run_analysis', 'view_results'],
      ANALYST: ['view_events', 'run_analysis', 'view_results', 'manage_analyses', 'inspect_data', 'manage_datasets'],
      ADMIN: ['view_events', 'run_analysis', 'view_results', 'manage_analyses', 'inspect_data', 'manage_datasets', 'manage_users', 'manage_permissions', 'manage_system', 'view_security_logs', 'view_audit_logs'],
    }
    return (perms[user.role] || []).includes(perm)
  }

  const isAdmin = user?.role === 'ADMIN'
  const isAnalyst = user?.role === 'ANALYST' || isAdmin

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, loadUser, hasPermission, isAdmin, isAnalyst }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
