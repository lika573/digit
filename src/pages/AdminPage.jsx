import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { canAccessAdmin } from '../utils/roles'
import { fetchPendingDevelopers, approveDeveloper, rejectDeveloper } from '../services/adminService'
import DeveloperCvSummary from '../components/DeveloperCvSummary'
import DigitMark from '../components/DigitMark'
import { RefreshCw, CheckCircle, XCircle, Users } from 'lucide-react'

export default function AdminPage() {
  const { profile, loading } = useAuth()
  const [developers, setDevelopers] = useState([])
  const [fetching, setFetching]     = useState(false)
  const [actionId, setActionId]     = useState(null)

  const isAdmin = canAccessAdmin(profile)

  async function load() {
    setFetching(true)
    try {
      const devs = await fetchPendingDevelopers()
      setDevelopers(devs)
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    if (isAdmin) load()
  }, [isAdmin])

  if (loading) return null
  if (!isAdmin) return <Navigate to="/" replace />

  async function handleApprove(uid) {
    setActionId(uid)
    await approveDeveloper(uid)
    setDevelopers(ds => ds.filter(d => d.uid !== uid))
    setActionId(null)
  }

  async function handleReject(uid) {
    setActionId(uid)
    await rejectDeveloper(uid)
    setDevelopers(ds => ds.filter(d => d.uid !== uid))
    setActionId(null)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Admin Navbar */}
      <nav className="navbar">
        <DigitMark size={28} />
        <span className="badge badge--accent">მენეჯერის პანელი</span>
      </nav>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: 6 }}>შემსრულებელთა განხილვა</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
              <Users size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
              განხილვაში: {developers.length} განაცხადი
            </p>
          </div>
          <button className="btn btn--secondary btn--sm" onClick={load} disabled={fetching}>
            <RefreshCw size={14} className={fetching ? 'spin' : ''} />
            განახლება
          </button>
        </div>

        {fetching ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <span className="spinner" style={{ width: 36, height: 36, margin: '0 auto' }} />
          </div>
        ) : developers.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
            <CheckCircle size={40} style={{ margin: '0 auto 16px', color: 'var(--success)', opacity: 0.6 }} />
            <p>ყველა განაცხადი განხილულია</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {developers.map(dev => (
              <DeveloperCvSummary
                key={dev.uid}
                developer={dev}
                actions={
                  <>
                    <button
                      className="btn btn--success btn--sm"
                      onClick={() => handleApprove(dev.uid)}
                      disabled={actionId === dev.uid}
                    >
                      {actionId === dev.uid ? <span className="spinner" /> : <CheckCircle size={14} />}
                      დამტკიცება
                    </button>
                    <button
                      className="btn btn--danger btn--sm"
                      onClick={() => handleReject(dev.uid)}
                      disabled={actionId === dev.uid}
                    >
                      <XCircle size={14} />
                      უარყოფა
                    </button>
                  </>
                }
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
