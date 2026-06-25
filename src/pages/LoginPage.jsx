import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DigitMark from '../components/DigitMark'
import { LogIn } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      setError('ელ-ფოსტა ან პაროლი არასწორია.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div className="card" style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ marginBottom: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <DigitMark size={40} />
          <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: 4 }}>სისტემაში შესვლა</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>DIGIT-ის ანგარიშში შეხვიდეთ</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="label" htmlFor="email">ელ-ფოსტა</label>
            <input
              id="email"
              name="email"
              type="email"
              className={`input ${error ? 'input--error' : ''}`}
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="label" htmlFor="password">პაროლი</label>
            <input
              id="password"
              name="password"
              type="password"
              className={`input ${error ? 'input--error' : ''}`}
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={loading}>
            {loading ? <span className="spinner" /> : <LogIn size={18} />}
            შესვლა
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          ანგარიში არ გაქვთ?{' '}
          <Link to="/register">დარეგისტრირდით</Link>
        </p>
      </div>
    </div>
  )
}
