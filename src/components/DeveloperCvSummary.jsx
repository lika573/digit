import { Star, Briefcase, CheckCircle, XCircle, Clock } from 'lucide-react'
import { SERVICE_CATEGORIES } from '../data/services'
import { DEVELOPER_STATUS } from '../utils/roles'

const STATUS_CONFIG = {
  [DEVELOPER_STATUS.PENDING]:  { label: 'განხილვაში',    icon: Clock,        className: 'badge--neutral' },
  [DEVELOPER_STATUS.APPROVED]: { label: 'დამტკიცებული',  icon: CheckCircle,  className: 'badge--success' },
  [DEVELOPER_STATUS.REJECTED]: { label: 'უარყოფილი',     icon: XCircle,      className: 'badge--danger' },
}

export default function DeveloperCvSummary({ developer, actions }) {
  const status = STATUS_CONFIG[developer.developerRequestStatus] || STATUS_CONFIG[DEVELOPER_STATUS.PENDING]
  const StatusIcon = status.icon

  const categoryLabels = (developer.categories || []).map(id => {
    const cat = SERVICE_CATEGORIES.find(c => c.id === id)
    return cat ? cat.label : id
  })

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h4 style={{ fontSize: 'var(--text-lg)', marginBottom: 4 }}>{developer.displayName}</h4>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{developer.email}</p>
        </div>
        <span className={`badge ${status.className}`} style={{ flexShrink: 0 }}>
          <StatusIcon size={12} />
          {status.label}
        </span>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          <Briefcase size={14} />
          <span>{developer.experienceYears ?? 0} წელი გამოც.</span>
        </div>
        {developer.ratingCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            <Star size={14} style={{ color: 'var(--warning)' }} />
            <span>{(developer.ratingAvg || 0).toFixed(1)} ({developer.ratingCount})</span>
          </div>
        )}
      </div>

      {/* Bio */}
      {developer.bio && (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {developer.bio}
        </p>
      )}

      {/* Categories */}
      {categoryLabels.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {categoryLabels.map(label => (
            <span key={label} className="badge badge--accent">{label}</span>
          ))}
        </div>
      )}

      {/* Actions slot */}
      {actions && <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>{actions}</div>}
    </div>
  )
}
