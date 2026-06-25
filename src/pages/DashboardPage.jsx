import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { canAccessDashboard } from '../utils/roles'
import ManagerOrdersPanel from '../components/ManagerOrdersPanel'
import DigitMark from '../components/DigitMark'
import { LayoutDashboard } from 'lucide-react'

export default function DashboardPage() {
  const { profile, loading } = useAuth()

  if (loading) return null
  if (!canAccessDashboard(profile)) return <Navigate to="/" replace />

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <nav className="navbar">
        <DigitMark size={28} />
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
          <LayoutDashboard size={16} />
          {profile?.displayName}
        </span>
      </nav>

      <main style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: 6 }}>მენეჯერის პანელი</h1>
          <p style={{ color: 'var(--text-muted)' }}>შეკვეთების მართვა, ფასების და შემსრულებლების დანიშვნა</p>
        </div>

        <ManagerOrdersPanel />
      </main>
    </div>
  )
}
