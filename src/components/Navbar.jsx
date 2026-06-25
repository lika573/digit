import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DigitMark from './DigitMark'
import { ROLES } from '../utils/roles'
import { LogOut, LayoutDashboard, ListOrdered, PlusCircle, ShieldCheck, Smartphone } from 'lucide-react'

export default function Navbar() {
  const { user, profile, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/" style={{ textDecoration: 'none' }}>
        <DigitMark size={30} />
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {!user ? (
          <>
            <Link to="/login" className="btn btn--ghost btn--sm">შესვლა</Link>
            <Link to="/register" className="btn btn--primary btn--sm">რეგისტრაცია</Link>
          </>
        ) : (
          <>
            {profile?.role === ROLES.CUSTOMER && (
              <>
                <Link to="/contact"     className="btn btn--ghost btn--sm"><PlusCircle size={14} /> ახალი</Link>
                <Link to="/my-requests" className="btn btn--ghost btn--sm"><ListOrdered size={14} /> მოთხოვნები</Link>
              </>
            )}
            {profile?.role === ROLES.MANAGER && (
              <>
                <Link to="/dashboard" className="btn btn--ghost btn--sm"><LayoutDashboard size={14} /> პანელი</Link>
                <Link to="/admin"     className="btn btn--ghost btn--sm"><ShieldCheck size={14} /> ადმინი</Link>
              </>
            )}
            {profile?.role === ROLES.DEVELOPER && (
              <Link to="/developer-dashboard" className="btn btn--ghost btn--sm"><Smartphone size={14} /> ჩემი ტასკები</Link>
            )}

            <button className="btn btn--ghost btn--sm" onClick={handleLogout} title="გასვლა">
              <LogOut size={14} />
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
