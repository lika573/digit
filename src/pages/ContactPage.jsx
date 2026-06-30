import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, doc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { SERVICE_CATEGORIES, PRIORITY_OPTIONS } from '../data/services'
import { createOrder } from '../services/orderService'
import { uploadAttachment } from '../services/attachmentService'
import TicketAttachmentPicker from '../components/TicketAttachmentPicker'
import { Send, AlertCircle } from 'lucide-react'

function formatSubmitError(err) {
  if (err.code === 'permission-denied') {
    return 'წვდომა აკრძალულია. დარწმუნდით, რომ თქვენი ანგარიში კლიენტის როლითაა.'
  }
  if (err.code === 'storage/unauthorized' || err.code === 'storage/unauthenticated') {
    return 'ფაილის ატვირთვა ვერ მოხერხდა — საცავის წვდომა აკრძალულია.'
  }
  if (err.message === 'upload-timeout') {
    return 'ფაილის ატვირთვა ძალიან ხანგრძლივად გრძელდება. შეამოწმეთ ინტერნეტი და სცადეთ ახლიდან.'
  }
  return 'შეკვეთის გაგზავნა ვერ მოხერხდა. სცადეთ ახლიდან.'
}

export default function ContactPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    category: '',
    priority: '',
    description: '',
  })
  const [files, setFiles]     = useState([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress]   = useState(0)
  const [statusText, setStatusText] = useState('')
  const [error, setError]         = useState('')

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function handleAddFiles(newFiles) {
    setFiles(prev => [...prev, ...newFiles])
  }

  function handleRemoveFile(index) {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.category) { setError('აირჩიეთ კატეგორია.'); return }
    if (!form.priority)  { setError('აირჩიეთ პრიორიტეტი.'); return }

    setUploading(true)
    setStatusText('მოთხოვნის მომზადება...')
    try {
      const orderRef = doc(collection(db, 'orders'))
      const orderId = orderRef.id

      const attachments = []
      for (let i = 0; i < files.length; i++) {
        setStatusText(`ფაილის ატვირთვა (${i + 1}/${files.length})...`)
        const att = await uploadAttachment(orderId, files[i], pct => {
          setProgress(Math.round(((i / files.length) + pct / 100 / files.length) * 100))
        })
        attachments.push(att)
      }

      setStatusText('მოთხოვნის შენახვა...')
      setProgress(files.length > 0 ? 100 : 0)

      await createOrder({
        orderId,
        customerId:   user.uid,
        customerName: profile?.displayName || user.displayName || user.email,
        title:        form.title,
        category:     form.category,
        priority:     form.priority,
        description:  form.description,
        attachments,
      })

      navigate('/my-requests')
    } catch (err) {
      console.error(err)
      setError(formatSubmitError(err))
    } finally {
      setUploading(false)
      setProgress(0)
      setStatusText('')
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: 8 }}>ახალი მოთხოვნა</h1>
        <p style={{ color: 'var(--text-muted)' }}>აღწერეთ თქვენი IT პრობლემა და ჩვენ შემსრულებელს მოვძებნით</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Title */}
        <div className="form-group">
          <label className="label" htmlFor="title">სათაური</label>
          <input
            id="title"
            name="title"
            className="input"
            placeholder="მაგ: ლეპტოპი არ ირთვება"
            value={form.title}
            onChange={handleChange}
            required
            maxLength={120}
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="label">კატეგორია</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {SERVICE_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setForm(f => ({ ...f, category: cat.id }))}
                className="btn btn--secondary"
                style={{
                  justifyContent: 'flex-start',
                  padding: '12px 14px',
                  fontSize: 'var(--text-sm)',
                  borderColor: form.category === cat.id ? 'var(--accent)' : undefined,
                  color: form.category === cat.id ? 'var(--accent-light)' : undefined,
                  background: form.category === cat.id ? 'var(--accent-subtle)' : undefined,
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div className="form-group">
          <label className="label">სასწრაფოობა</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {PRIORITY_OPTIONS.map(p => {
              const isUrgent   = p.id === 'urgent'
              const isSelected = form.priority === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, priority: p.id }))}
                  className="btn btn--secondary"
                  style={{
                    flex: 1,
                    flexDirection: 'column',
                    gap: 2,
                    padding: '10px 8px',
                    fontSize: 'var(--text-xs)',
                    borderColor: isSelected
                      ? (isUrgent ? 'var(--danger)' : 'var(--accent)')
                      : undefined,
                    color: isSelected
                      ? (isUrgent ? 'var(--danger)' : 'var(--accent-light)')
                      : undefined,
                    background: isSelected
                      ? (isUrgent ? 'var(--danger-subtle)' : 'var(--accent-subtle)')
                      : undefined,
                    boxShadow: isSelected && isUrgent
                      ? '0 0 12px rgba(244,63,94,0.25)'
                      : isSelected
                      ? '0 0 12px var(--accent-glow)'
                      : undefined,
                  }}
                >
                  <span style={{ fontWeight: 700 }}>{p.label}</span>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{p.description}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="label" htmlFor="description">პრობლემის აღწერა</label>
          <textarea
            id="description"
            name="description"
            className="textarea"
            placeholder="რაც შეიძლება დეტალურად აღწერეთ..."
            value={form.description}
            onChange={handleChange}
            required
            style={{ minHeight: 120 }}
          />
        </div>

        {/* Attachments */}
        <TicketAttachmentPicker files={files} onAdd={handleAddFiles} onRemove={handleRemoveFile} />

        {/* Upload progress */}
        {uploading && files.length > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              <span>{statusText || 'ფაილების ატვირთვა...'}</span>
              <span>{progress}%</span>
            </div>
            <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 2 }}>
              <div style={{ height: '100%', width: `${progress}%`, background: 'var(--accent)', borderRadius: 2, transition: 'width 0.2s' }} />
            </div>
          </div>
        )}

        {error && (
          <p className="form-error">
            <AlertCircle size={14} />
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={uploading}>
          {uploading ? <span className="spinner" /> : <Send size={18} />}
          {uploading ? 'იგზავნება...' : 'მოთხოვნის გაგზავნა'}
        </button>
      </form>
    </div>
  )
}
