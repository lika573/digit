import { useRef, useState } from 'react'
import { Paperclip, X, Upload, Image, Video, File as FileIcon } from 'lucide-react'
import { validateFile, MAX_FILES } from '../services/attachmentService'

function FileTypeIcon({ type }) {
  if (type.startsWith('image/')) return <Image size={14} />
  if (type.startsWith('video/')) return <Video size={14} />
  return <FileIcon size={14} />
}

export default function TicketAttachmentPicker({ files, onAdd, onRemove }) {
  const inputRef = useRef(null)
  const [error, setError]  = useState('')

  function handleChange(e) {
    setError('')
    const selected = Array.from(e.target.files || [])
    const remaining = MAX_FILES - files.length

    if (selected.length > remaining) {
      setError(`მაქსიმუმ ${MAX_FILES} ფაილია დაშვებული.`)
      e.target.value = ''
      return
    }

    for (const f of selected) {
      const err = validateFile(f)
      if (err) { setError(err); e.target.value = ''; return }
    }

    onAdd(selected)
    e.target.value = ''
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="label">დანართები (მაქს. {MAX_FILES})</span>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => inputRef.current?.click()}
          disabled={files.length >= MAX_FILES}
        >
          <Paperclip size={14} />
          ფაილის დამატება
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*,application/pdf"
          onChange={handleChange}
          style={{ display: 'none' }}
        />
      </div>

      {error && <p className="form-error" style={{ marginBottom: 8 }}>{error}</p>}

      {files.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {files.map((f, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 12px',
              }}
            >
              <span style={{ color: 'var(--accent-light)' }}>
                <FileTypeIcon type={f.type} />
              </span>
              <span style={{ flex: 1, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {f.name}
              </span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', flexShrink: 0 }}>
                {(f.size / 1024 / 1024).toFixed(1)} MB
              </span>
              <button type="button" className="btn btn--ghost btn--icon" onClick={() => onRemove(i)} style={{ padding: 4 }}>
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {files.length === 0 && (
        <div
          onClick={() => inputRef.current?.click()}
          style={{
            border: '2px dashed var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '20px',
            textAlign: 'center',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            fontSize: 'var(--text-sm)',
            transition: 'border-color var(--transition)',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
        >
          <Upload size={20} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
          <p>სურათი, ვიდეო ან PDF (მაქს. 10/50 MB)</p>
        </div>
      )}
    </div>
  )
}
