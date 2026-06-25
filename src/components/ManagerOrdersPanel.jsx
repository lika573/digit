import { useEffect, useState } from 'react'
import { subscribeToAllOrders, offerPrice, assignDeveloper, updatePaymentStatus, updatePayoutStatus } from '../services/orderService'
import { fetchApprovedDevelopers } from '../services/adminService'
import { ORDER_STATUS, ORDER_STATUS_LABELS, SERVICE_CATEGORIES, PAYMENT_STATUS, PAYOUT_STATUS } from '../data/services'
import { DollarSign, User, RefreshCw, ChevronDown, ChevronUp, CreditCard, Wallet } from 'lucide-react'

const STATUS_BADGE = {
  [ORDER_STATUS.NEW]:             'badge--neutral',
  [ORDER_STATUS.QUOTE_OFFERED]:   'badge--cyan',
  [ORDER_STATUS.QUOTE_CONFIRMED]: 'badge--cyan',
  [ORDER_STATUS.ASSIGNED]:        'badge--pulse',
  [ORDER_STATUS.IN_PROGRESS]:     'badge--pulse',
  [ORDER_STATUS.COMPLETED]:       'badge--success',
  [ORDER_STATUS.CANCELLED]:       'badge--danger',
}

function OrderRow({ order }) {
  const [expanded, setExpanded] = useState(false)
  const [price, setPrice]       = useState(order.offeredPrice ?? '')
  const [offering, setOffering] = useState(false)
  const [developers, setDevelopers] = useState([])
  const [loadingDevs, setLoadingDevs] = useState(false)
  const [selectedDev, setSelectedDev] = useState('')
  const [assigning, setAssigning]     = useState(false)

  const cat = SERVICE_CATEGORIES.find(c => c.id === order.category)

  async function handleLoadDevs() {
    setLoadingDevs(true)
    const devs = await fetchApprovedDevelopers(order.category)
    setDevelopers(devs)
    setLoadingDevs(false)
  }

  useEffect(() => {
    if (expanded && order.status === ORDER_STATUS.QUOTE_CONFIRMED) {
      handleLoadDevs()
    }
  }, [expanded, order.status])

  async function handleOfferPrice(e) {
    e.preventDefault()
    if (!price) return
    setOffering(true)
    try { await offerPrice(order.id, price) } finally { setOffering(false) }
  }

  async function handleAssign(e) {
    e.preventDefault()
    if (!selectedDev) return
    const dev = developers.find(d => d.uid === selectedDev)
    if (!dev) return
    setAssigning(true)
    try { await assignDeveloper(order.id, dev.uid, dev.displayName) } finally { setAssigning(false) }
  }

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Header row */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', cursor: 'pointer' }}
        onClick={() => setExpanded(x => !x)}
      >
        <span className={`badge ${STATUS_BADGE[order.status] || 'badge--muted'}`}>
          {ORDER_STATUS_LABELS[order.status] || order.status}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.title}</p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            {order.customerName} · {cat?.label ?? order.category}
          </p>
        </div>
        {order.offeredPrice && (
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--accent-light)', fontWeight: 700, flexShrink: 0 }}>
            {order.offeredPrice}₾
          </span>
        )}
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </div>

      {/* Expanded panel */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {order.description && (
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{order.description}</p>
          )}

          {/* Offer price — only when NEW */}
          {order.status === ORDER_STATUS.NEW && (
            <form onSubmit={handleOfferPrice} style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                type="number"
                min="1"
                placeholder="ფასი ₾"
                value={price}
                onChange={e => setPrice(e.target.value)}
                style={{ maxWidth: 160 }}
                required
              />
              <button type="submit" className="btn btn--primary btn--sm" disabled={offering}>
                {offering ? <span className="spinner" /> : <DollarSign size={14} />}
                ფასის შეთავაზება
              </button>
            </form>
          )}

          {/* Assign developer — only when QUOTE_CONFIRMED */}
          {order.status === ORDER_STATUS.QUOTE_CONFIRMED && (
            <form onSubmit={handleAssign} style={{ display: 'flex', gap: 8 }}>
              {loadingDevs ? (
                <span className="spinner" />
              ) : (
                <select
                  className="select"
                  value={selectedDev}
                  onChange={e => setSelectedDev(e.target.value)}
                  style={{ flex: 1 }}
                  required
                >
                  <option value="">შემსრულებლის არჩევა...</option>
                  {developers.map(d => (
                    <option key={d.uid} value={d.uid}>
                      {d.displayName} ({d.experienceYears}წ · ★{d.ratingAvg?.toFixed(1) || '—'})
                    </option>
                  ))}
                </select>
              )}
              <button type="submit" className="btn btn--primary btn--sm" disabled={assigning || loadingDevs}>
                {assigning ? <span className="spinner" /> : <User size={14} />}
                დანიშვნა
              </button>
            </form>
          )}

          {/* Payment & payout toggles */}
          {[ORDER_STATUS.COMPLETED, ORDER_STATUS.IN_PROGRESS, ORDER_STATUS.ASSIGNED].includes(order.status) && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {/* Payment status */}
              <button
                className={`btn btn--sm ${order.paymentStatus === PAYMENT_STATUS.PAID ? 'btn--success' : 'btn--secondary'}`}
                onClick={() => updatePaymentStatus(order.id, order.paymentStatus === PAYMENT_STATUS.PAID ? PAYMENT_STATUS.UNPAID : PAYMENT_STATUS.PAID)}
              >
                <CreditCard size={14} />
                {order.paymentStatus === PAYMENT_STATUS.PAID ? 'გადახდილი' : 'გადახდა'}
              </button>

              {/* Payout status */}
              <button
                className={`btn btn--sm ${order.payoutStatus === PAYOUT_STATUS.PAID ? 'btn--success' : 'btn--secondary'}`}
                onClick={() => updatePayoutStatus(order.id, order.payoutStatus === PAYOUT_STATUS.PAID ? PAYOUT_STATUS.PENDING : PAYOUT_STATUS.PAID)}
              >
                <Wallet size={14} />
                {order.payoutStatus === PAYOUT_STATUS.PAID ? 'გასამრჯელო გადახდილი' : 'გასამრჯელო'}
              </button>
            </div>
          )}

          {/* Assigned developer info */}
          {order.assignedDeveloperName && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              შემსრულებელი: <strong>{order.assignedDeveloperName}</strong>
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default function ManagerOrdersPanel() {
  const [orders, setOrders]   = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('all')

  useEffect(() => {
    const unsub = subscribeToAllOrders(data => {
      setOrders(data)
      setLoading(false)
    })
    return unsub
  }, [])

  const FILTERS = [
    { id: 'all',    label: 'ყველა' },
    { id: ORDER_STATUS.NEW,             label: 'ახალი' },
    { id: ORDER_STATUS.QUOTE_OFFERED,   label: 'ფასი შეთ.' },
    { id: ORDER_STATUS.QUOTE_CONFIRMED, label: 'დადასტ.' },
    { id: ORDER_STATUS.ASSIGNED,        label: 'დანიშნ.' },
    { id: ORDER_STATUS.IN_PROGRESS,     label: 'მიმდ.' },
    { id: ORDER_STATUS.COMPLETED,       label: 'დასრ.' },
  ]

  const visible = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <span className="spinner" style={{ width: 36, height: 36, margin: '0 auto' }} />
      </div>
    )
  }

  return (
    <div>
      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {FILTERS.map(f => (
          <button
            key={f.id}
            className={`btn btn--sm ${filter === f.id ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
          შეკვეთები არ არის
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map(o => <OrderRow key={o.id} order={o} />)}
        </div>
      )}
    </div>
  )
}
