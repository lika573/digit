import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { subscribeToCustomerOrders, acceptQuote, rejectQuote } from '../services/orderService'
import { submitRating } from '../services/ratingService'
import { ORDER_STATUS, ORDER_STATUS_LABELS, SERVICE_CATEGORIES } from '../data/services'
import { CheckCircle, XCircle, Clock, Star, Plus, Loader } from 'lucide-react'

const STATUS_BADGE = {
  [ORDER_STATUS.NEW]:             { cls: 'badge--neutral', label: ORDER_STATUS_LABELS.new },
  [ORDER_STATUS.QUOTE_OFFERED]:   { cls: 'badge--cyan',    label: ORDER_STATUS_LABELS.quote_offered },
  [ORDER_STATUS.QUOTE_CONFIRMED]: { cls: 'badge--cyan',    label: ORDER_STATUS_LABELS.quote_confirmed },
  [ORDER_STATUS.ASSIGNED]:        { cls: 'badge--pulse',   label: ORDER_STATUS_LABELS.assigned },
  [ORDER_STATUS.IN_PROGRESS]:     { cls: 'badge--pulse',   label: ORDER_STATUS_LABELS.in_progress },
  [ORDER_STATUS.COMPLETED]:       { cls: 'badge--success', label: ORDER_STATUS_LABELS.completed },
  [ORDER_STATUS.CANCELLED]:       { cls: 'badge--danger',  label: ORDER_STATUS_LABELS.cancelled },
}

function StarRatingInput({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
        >
          <Star
            size={22}
            fill={n <= value ? 'var(--warning)' : 'none'}
            style={{ color: n <= value ? 'var(--warning)' : 'var(--text-muted)' }}
          />
        </button>
      ))}
    </div>
  )
}

function OrderCard({ order }) {
  const badge = STATUS_BADGE[order.status] || { cls: 'badge--muted', label: order.status }
  const cat   = SERVICE_CATEGORIES.find(c => c.id === order.category)

  const [accepting, setAccepting] = useState(false)
  const [rejecting, setRejecting] = useState(false)

  const [rating, setRating]       = useState(0)
  const [review, setReview]       = useState('')
  const [submittingRating, setSubmittingRating] = useState(false)
  const [ratingDone, setRatingDone] = useState(!!order.rating)

  async function handleAccept() {
    setAccepting(true)
    try { await acceptQuote(order.id) } finally { setAccepting(false) }
  }

  async function handleReject() {
    setRejecting(true)
    try { await rejectQuote(order.id) } finally { setRejecting(false) }
  }

  async function handleRatingSubmit(e) {
    e.preventDefault()
    if (!rating) return
    setSubmittingRating(true)
    try {
      await submitRating({ orderId: order.id, developerId: order.assignedDeveloperId, rating, review })
      setRatingDone(true)
    } finally {
      setSubmittingRating(false)
    }
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h4 style={{ fontSize: 'var(--text-base)', marginBottom: 4 }}>{order.title}</h4>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {cat && <span className="badge badge--accent">{cat.label}</span>}
            <span className={`badge ${badge.cls}`}>{badge.label}</span>
          </div>
        </div>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', flexShrink: 0 }}>
          {order.createdAt?.toDate?.()?.toLocaleDateString('ka-GE') ?? '—'}
        </span>
      </div>

      {/* Quote offered */}
      {order.status === ORDER_STATUS.QUOTE_OFFERED && (
        <div style={{ background: 'var(--warning-subtle)', border: '1px solid var(--warning)', borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--warning)' }}>
            მენეჯერმა შემოგთავაზა ფასი: <strong>{order.offeredPrice?.toLocaleString()} ₾</strong>
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn--success btn--sm" onClick={handleAccept} disabled={accepting || rejecting}>
              {accepting ? <span className="spinner" /> : <CheckCircle size={14} />}
              მიღება
            </button>
            <button className="btn btn--danger btn--sm" onClick={handleReject} disabled={accepting || rejecting}>
              <XCircle size={14} />
              უარყოფა
            </button>
          </div>
        </div>
      )}

      {/* Assigned developer */}
      {order.assignedDeveloperName && order.status !== ORDER_STATUS.COMPLETED && (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          შემსრულებელი: <span style={{ color: 'var(--text-primary)' }}>{order.assignedDeveloperName}</span>
        </p>
      )}

      {/* Rating form */}
      {order.status === ORDER_STATUS.COMPLETED && !ratingDone && (
        <form onSubmit={handleRatingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--bg-elevated)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 2 }}>შეაფასეთ შემსრულებელი</p>
          <StarRatingInput value={rating} onChange={setRating} />
          <textarea
            className="textarea"
            placeholder="კომენტარი (სურვილისამებრ)..."
            value={review}
            onChange={e => setReview(e.target.value)}
            style={{ minHeight: 70 }}
          />
          <button type="submit" className="btn btn--primary btn--sm" disabled={!rating || submittingRating}>
            {submittingRating ? <span className="spinner" /> : <Star size={14} />}
            შეფასების გაგზავნა
          </button>
        </form>
      )}

      {ratingDone && order.status === ORDER_STATUS.COMPLETED && (
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <CheckCircle size={14} /> შეფასება გაგზავნილია
        </p>
      )}
    </div>
  )
}

export default function MyRequestsPage() {
  const { user } = useAuth()
  const [orders, setOrders]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeToCustomerOrders(user.uid, data => {
      setOrders(data)
      setLoading(false)
    })
    return unsub
  }, [user.uid])

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: 6 }}>ჩემი მოთხოვნები</h1>
          <p style={{ color: 'var(--text-muted)' }}>თქვენი IT შეკვეთების სია</p>
        </div>
        <Link to="/contact" className="btn btn--primary">
          <Plus size={16} />
          ახალი მოთხოვნა
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Loader size={36} style={{ margin: '0 auto', color: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <Clock size={40} style={{ margin: '0 auto 16px', color: 'var(--text-muted)', opacity: 0.5 }} />
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>მოთხოვნები არ გაქვთ</p>
          <Link to="/contact" className="btn btn--primary">
            <Plus size={16} />
            პირველი მოთხოვნის შექმნა
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map(o => <OrderCard key={o.id} order={o} />)}
        </div>
      )}
    </div>
  )
}
