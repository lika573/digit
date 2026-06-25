import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { canAccessDeveloperDashboard } from '../utils/roles'
import { subscribeToDeveloperOrders, startWork, completeWork } from '../services/orderService'
import { updateDeveloperProfile } from '../services/userService'
import { ORDER_STATUS, ORDER_STATUS_LABELS, SERVICE_CATEGORIES } from '../data/services'
import { CheckSquare, ListTodo, User, Play, Flag, Star, Wallet, Briefcase, RefreshCw } from 'lucide-react'

/* ── Tab: Tasks ─────────────────────────────────────────── */
function TaskCard({ order }) {
  const [busy, setBusy] = useState(false)

  const cat = SERVICE_CATEGORIES.find(c => c.id === order.category)

  async function handleStart() {
    setBusy(true)
    try { await startWork(order.id) } finally { setBusy(false) }
  }

  async function handleComplete() {
    setBusy(true)
    try { await completeWork(order.id) } finally { setBusy(false) }
  }

  const isInProgress = order.status === ORDER_STATUS.IN_PROGRESS
  return (
    <div className={`card${isInProgress ? ' task-card--active' : ''}`} style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 'var(--text-base)', marginBottom: 6 }}>{order.title}</p>
          {cat && <span className="badge badge--neutral" style={{ fontSize: 'var(--text-xs)' }}>{cat.label}</span>}
        </div>
        <span className={`badge ${isInProgress ? 'badge--pulse' : 'badge--cyan'}`}>
          {ORDER_STATUS_LABELS[order.status] || order.status}
        </span>
      </div>

      {order.description && (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {order.description.slice(0, 180)}{order.description.length > 180 ? '...' : ''}
        </p>
      )}

      {order.offeredPrice && (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--accent-light)', fontWeight: 700 }}>
          ₾{order.offeredPrice?.toLocaleString()}
        </p>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        {order.status === ORDER_STATUS.ASSIGNED && (
          <button className="btn btn--primary btn--full" onClick={handleStart} disabled={busy}>
            {busy ? <span className="spinner" /> : <Play size={16} />}
            სამუშაოს დაწყება
          </button>
        )}
        {order.status === ORDER_STATUS.IN_PROGRESS && (
          <button className="btn btn--success btn--full" onClick={handleComplete} disabled={busy}>
            {busy ? <span className="spinner" /> : <Flag size={16} />}
            დასრულება
          </button>
        )}
      </div>
    </div>
  )
}

/* ── Tab: Completed ─────────────────────────────────────── */
function CompletedCard({ order }) {
  const cat = SERVICE_CATEGORIES.find(c => c.id === order.category)
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: 0.85 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{order.title}</p>
        <span className="badge badge--success">დასრულებული</span>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {cat && <span className="badge badge--accent">{cat.label}</span>}
        {order.offeredPrice && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--success)', fontWeight: 700 }}>₾{order.offeredPrice}</span>}
        {order.rating && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-xs)', color: 'var(--warning)' }}>
            <Star size={12} fill="var(--warning)" /> {order.rating}
          </span>
        )}
      </div>
    </div>
  )
}

/* ── Tab: Profile ───────────────────────────────────────── */
function ProfileTab({ profile, onSaved }) {
  const [form, setForm] = useState({
    bio: profile?.bio ?? '',
    experienceYears: profile?.experienceYears ?? '',
    categories: profile?.categories ?? [],
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)

  function toggleCat(id) {
    setForm(f => ({
      ...f,
      categories: f.categories.includes(id) ? f.categories.filter(c => c !== id) : [...f.categories, id],
    }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await updateDeveloperProfile(profile.uid, form)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      onSaved?.()
    } finally {
      setSaving(false)
    }
  }

  const earnings = profile?.earnings ?? 0
  const avg      = profile?.ratingAvg ?? 0
  const count    = profile?.ratingCount ?? 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Wallet */}
      <div className="card card--accent" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 4 }}>ციფრული საფულე</p>
          <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--accent-light)' }}>
            ₾{earnings.toLocaleString()}
          </p>
        </div>
        <Wallet size={32} style={{ color: 'var(--accent)', opacity: 0.6 }} />
      </div>

      {/* Rating */}
      {count > 0 && (
        <div className="card" style={{ display: 'flex', gap: 20 }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--warning)' }}>{avg.toFixed(1)}</p>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>რეიტინგი</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 800 }}>{count}</p>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>შეფასება</p>
          </div>
        </div>
      )}

      {/* CV edit form */}
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h3 style={{ fontSize: 'var(--text-lg)' }}>CV რედაქტირება</h3>

        <div className="form-group">
          <label className="label">ბიო</label>
          <textarea
            className="textarea"
            value={form.bio}
            onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
            style={{ minHeight: 90 }}
          />
        </div>

        <div className="form-group">
          <label className="label">გამოცდილება (წლები)</label>
          <input
            className="input"
            type="number"
            min="0"
            max="50"
            value={form.experienceYears}
            onChange={e => setForm(f => ({ ...f, experienceYears: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label className="label">კატეგორიები</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SERVICE_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCat(cat.id)}
                className="badge"
                style={{
                  cursor: 'pointer',
                  padding: '6px 12px',
                  fontSize: 'var(--text-xs)',
                  background: form.categories.includes(cat.id) ? 'var(--accent-subtle)' : 'var(--bg-elevated)',
                  color: form.categories.includes(cat.id) ? 'var(--accent-light)' : 'var(--text-secondary)',
                  border: `1px solid ${form.categories.includes(cat.id) ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? <span className="spinner" /> : <RefreshCw size={14} />}
          {saved ? 'შენახულია ✓' : 'შენახვა'}
        </button>
      </form>
    </div>
  )
}

/* ── Main Page ──────────────────────────────────────────── */
const TABS = [
  { id: 'tasks',     label: 'ტასკები',     icon: ListTodo },
  { id: 'completed', label: 'შესრულებული', icon: CheckSquare },
  { id: 'profile',   label: 'პროფილი',     icon: User },
]

export default function DeveloperDashboardPage() {
  const { user, profile, loading, refreshProfile } = useAuth()
  const [tab, setTab]     = useState('tasks')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  const isApproved = canAccessDeveloperDashboard(profile)

  useEffect(() => {
    if (!user || !isApproved) return
    const unsub = subscribeToDeveloperOrders(user.uid, data => {
      setOrders(data)
      setOrdersLoading(false)
    })
    return unsub
  }, [user?.uid, isApproved])

  if (loading) return null

  if (!isApproved) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div className="card" style={{ maxWidth: 380, textAlign: 'center' }}>
          <Briefcase size={40} style={{ margin: '0 auto 16px', color: 'var(--text-muted)', opacity: 0.5 }} />
          <h3 style={{ marginBottom: 8 }}>ანგარიში განხილვაში</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
            თქვენი CV განიხილება. დამტკიცების შემდეგ მიიღებთ წვდომას.
          </p>
        </div>
      </div>
    )
  }

  const active    = orders.filter(o => [ORDER_STATUS.ASSIGNED, ORDER_STATUS.IN_PROGRESS].includes(o.status))
  const completed = orders.filter(o => o.status === ORDER_STATUS.COMPLETED)

  const TabIcon = TABS.find(t => t.id === tab)?.icon

  return (
    <div className="cyber-shell">
      {/* Header */}
      <div style={{
        padding: '16px 16px 14px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-surface)',
        position: 'relative',
        zIndex: 1,
      }}>
        <p style={{
          fontSize: 'var(--text-xs)',
          color: 'var(--cyan)',
          marginBottom: 3,
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}>
          // dispatch terminal
        </p>
        <h2 style={{ fontSize: 'var(--text-xl)', letterSpacing: '-0.02em' }}>
          {profile?.displayName}
        </h2>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '18px 14px 84px', overflowY: 'auto', position: 'relative', zIndex: 1 }}>
        {ordersLoading && tab !== 'profile' ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <span className="spinner" style={{ width: 28, height: 28, margin: '0 auto', borderTopColor: 'var(--cyan)' }} />
          </div>
        ) : (
          <>
            {tab === 'tasks' && (
              active.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <ListTodo size={34} style={{ margin: '0 auto 12px', color: 'var(--text-muted)', opacity: 0.4 }} />
                  <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                    // no active tasks
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {active.map(o => <TaskCard key={o.id} order={o} />)}
                </div>
              )
            )}

            {tab === 'completed' && (
              completed.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <CheckSquare size={34} style={{ margin: '0 auto 12px', color: 'var(--text-muted)', opacity: 0.4 }} />
                  <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                    // no completed tasks
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {completed.map(o => <CompletedCard key={o.id} order={o} />)}
                </div>
              )
            )}

            {tab === 'profile' && (
              <ProfileTab profile={profile} onSaved={refreshProfile} />
            )}
          </>
        )}
      </div>

      {/* Bottom nav — Electric Cyan active tabs */}
      <nav className="bottom-nav">
        {TABS.map(t => {
          const Icon = t.icon
          const isActive = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`bottom-nav__tab${isActive ? ' active' : ''}`}
            >
              <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
              {t.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
