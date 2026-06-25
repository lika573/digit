import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../utils/roles'
import { SERVICE_CATEGORIES } from '../data/services'
import { Monitor, Globe, Smartphone, Wifi, HardDrive, Shield, ArrowRight, Zap } from 'lucide-react'

const ICON_MAP = { Monitor, Globe, Smartphone, Wifi, HardDrive, Shield }

export default function HomePage() {
  const { user, profile } = useAuth()

  function getCtaLink() {
    if (!user) return '/register'
    if (profile?.role === ROLES.CUSTOMER)  return '/contact'
    if (profile?.role === ROLES.MANAGER)   return '/dashboard'
    if (profile?.role === ROLES.DEVELOPER) return '/developer-dashboard'
    return '/contact'
  }

  function getCtaLabel() {
    if (!user) return 'დაიწყეთ უფასოდ'
    if (profile?.role === ROLES.CUSTOMER)  return 'ახალი მოთხოვნა'
    if (profile?.role === ROLES.MANAGER)   return 'მენეჯერის პანელი'
    if (profile?.role === ROLES.DEVELOPER) return 'ჩემი ტასკები'
    return 'შეუდგეთ'
  }

  return (
    <div>
      {/* Hero */}
      <section style={{ padding: '80px 24px', textAlign: 'center', maxWidth: 760, margin: '0 auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--cyan-subtle)', border: '1px solid var(--border-cyan)', borderRadius: 'var(--radius-full)', padding: '6px 14px', marginBottom: 28 }}>
          <Zap size={13} style={{ color: 'var(--cyan-light)' }} />
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--cyan-light)', fontWeight: 600, letterSpacing: '0.05em', fontFamily: 'var(--font-mono)' }}>
            ქართული IT სერვისების მარკეტფლეისი
          </span>
        </div>

        <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', marginBottom: 20, lineHeight: 1.15 }}>
          IT პრობლემა?
          <br />
          <span style={{
            color: 'var(--accent-light)',
            textShadow: '0 0 30px rgba(0,245,160,0.45), 0 0 60px rgba(16,185,129,0.2)',
          }}>DIGIT</span> მოაგვარებს.
        </h1>

        <p style={{ fontSize: 'var(--text-lg)', color: 'var(--text-muted)', maxWidth: 540, margin: '0 auto 40px' }}>
          გამოაქვეყნეთ IT შეკვეთა, მიიღეთ ფასის შეთავაზება და
          კვალიფიციური სპეციალისტი თქვენი პრობლემის მოსაგვარებლად.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={getCtaLink()} className="btn btn--primary btn--lg">
            {getCtaLabel()}
            <ArrowRight size={18} />
          </Link>
          {!user && (
            <Link to="/login" className="btn btn--secondary btn--lg">
              შესვლა
            </Link>
          )}
        </div>
      </section>

      {/* Services grid */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px 80px' }}>
        <h2 style={{ fontSize: 'var(--text-2xl)', textAlign: 'center', marginBottom: 32 }}>სერვისების კატეგორიები</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          {SERVICE_CATEGORIES.map(cat => {
            const Icon = ICON_MAP[cat.icon] || Monitor
            return (
              <Link
                key={cat.id}
                to={user ? '/contact' : '/register'}
                className="card"
                style={{ textDecoration: 'none', textAlign: 'center', padding: '28px 16px', transition: 'border-color 150ms, transform 150ms' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.transform = '' }}
              >
                <div style={{ width: 48, height: 48, background: 'var(--accent-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                  <Icon size={22} style={{ color: 'var(--accent-light)' }} />
                </div>
                <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>{cat.label}</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* How it works */}
      <section style={{ background: 'var(--bg-surface)', padding: '64px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 8 }}>როგორ მუშაობს</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 48 }}>სამი ნაბიჯი IT პრობლემის მოსაგვარებლად</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              { n: '01', t: 'განაცხადი',   d: 'აღწერეთ IT პრობლემა, მიუთითეთ კატეგორია და სასწრაფოობა.' },
              { n: '02', t: 'ფასი',        d: 'მენეჯერი გამოგიგზავნით ფასის შეთავაზებას. თქვენ ირჩევთ.' },
              { n: '03', t: 'შესრულება',  d: 'კვალიფიციური სპეციალისტი იმუშავებს და თქვენ შეაფასებთ.' },
            ].map(step => (
              <div key={step.n} style={{ padding: '24px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                <p style={{ fontSize: 'var(--text-4xl)', fontWeight: 900, fontFamily: 'var(--font-mono)', color: 'var(--accent-light)', opacity: 0.25, marginBottom: 12, lineHeight: 1 }}>{step.n}</p>
                <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: 8 }}>{step.t}</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{step.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
