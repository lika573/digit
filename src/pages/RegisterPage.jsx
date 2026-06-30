import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DigitMark from '../components/DigitMark'
import { SERVICE_CATEGORIES } from '../data/services'
import { UserPlus, ChevronDown } from 'lucide-react'

const ROLE_OPTIONS = [
  { value: 'customer',  label: 'კლიენტი — IT სერვისების შეკვეთა' },
  { value: 'developer', label: 'შემსრულებელი — IT სერვისების შეთავაზება' },
]

export default function RegisterPage() {
  const { registerCustomer, registerDeveloper } = useAuth()
  const navigate = useNavigate()

  const [role, setRole]   = useState('customer')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    bio: '',
    experienceYears: '',
    categories: [],
  })

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  function toggleCategory(id) {
    setForm(f => ({
      ...f,
      categories: f.categories.includes(id)
        ? f.categories.filter(c => c !== id)
        : [...f.categories, id],
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('პაროლები არ ემთხვევა.')
      return
    }
    if (form.password.length < 6) {
      setError('პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.')
      return
    }
    if (role === 'developer' && form.categories.length === 0) {
      setError('აირჩიეთ მინიმუმ ერთი კატეგორია.')
      return
    }

    setLoading(true)
    try {
      if (role === 'developer') {
        await registerDeveloper({
          email: form.email,
          password: form.password,
          displayName: form.displayName,
          bio: form.bio,
          experienceYears: form.experienceYears,
          categories: form.categories,
        })
      } else {
        await registerCustomer({
          email: form.email,
          password: form.password,
          displayName: form.displayName,
        })
      }
      navigate('/')
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('ეს ელ-ფოსტა უკვე გამოყენებულია.')
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password ავტორიზაცია არ არის ჩართული Firebase Console-ში.')
      } else if (err.code === 'auth/weak-password') {
        setError('პაროლი ძალიან სუსტია. მინიმუმ 6 სიმბოლო.')
      } else if (err.code === 'auth/network-request-failed') {
        setError('ინტერნეტ კავშირის პრობლემა. შეამოწმეთ კავშირი.')
      } else {
        setError(`შეცდომა: ${err.code || err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 24px' }}>
      <div className="card" style={{ width: '100%', maxWidth: 520 }}>
        <div style={{ marginBottom: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <DigitMark size={40} />
          <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: 4 }}>რეგისტრაცია</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>შექმენით DIGIT-ის ანგარიში</p>
        </div>

        {/* Role picker */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
          {ROLE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRole(opt.value)}
              className="btn btn--secondary"
              style={{
                justifyContent: 'flex-start',
                textAlign: 'left',
                padding: '12px 14px',
                fontSize: 'var(--text-xs)',
                borderColor: role === opt.value ? 'var(--accent)' : undefined,
                color: role === opt.value ? 'var(--accent-light)' : undefined,
                background: role === opt.value ? 'var(--accent-subtle)' : undefined,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="label">სახელი და გვარი</label>
            <input className="input" name="displayName" placeholder="ნინო ბერიძე" value={form.displayName} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="label">ელ-ფოსტა</label>
            <input className="input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="label">პაროლი</label>
            <input className="input" name="password" type="password" placeholder="მინ. 6 სიმბოლო" value={form.password} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="label">პაროლის განმეორება</label>
            <input className="input" name="confirmPassword" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} required />
          </div>

          {/* Developer-only CV fields */}
          {role === 'developer' && (
            <>
              <hr className="divider" style={{ margin: '4px 0' }} />
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 4 }}>CV — შემსრულებლის პროფილი</p>

              <div className="form-group">
                <label className="label">მოკლე ბიო</label>
                <textarea
                  className="textarea"
                  name="bio"
                  placeholder="მოგვიყევით თქვენი გამოცდილების შესახებ..."
                  value={form.bio}
                  onChange={handleChange}
                  required
                  style={{ minHeight: 80 }}
                />
              </div>

              <div className="form-group">
                <label className="label">გამოცდილება (წლები)</label>
                <input
                  className="input"
                  name="experienceYears"
                  type="number"
                  min="0"
                  max="50"
                  placeholder="3"
                  value={form.experienceYears}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="label">სერვისების კატეგორიები</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  {SERVICE_CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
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
            </>
          )}

          {error && <p className="form-error">{error}</p>}

          {role === 'developer' && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              შემსრულებლის ანგარიში განიხილება მენეჯერის მიერ. დამტკიცების შემდეგ მიიღებთ შეტყობინებას.
            </p>
          )}

          <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? <span className="spinner" /> : <UserPlus size={18} />}
            რეგისტრაცია
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          ანგარიში უკვე გაქვთ?{' '}
          <Link to="/login">შესვლა</Link>
        </p>
      </div>
    </div>
  )
}
