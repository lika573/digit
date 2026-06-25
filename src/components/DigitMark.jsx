export default function DigitMark({ size = 32, showText = true, className = '' }) {
  const gradId = 'digit-grad-' + size
  return (
    <div className={`digit-mark ${className}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="DIGIT"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%"   stopColor="#10B981" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        {/* Background tile */}
        <rect width="40" height="40" rx="9" fill={`url(#${gradId})`} />
        {/* D letterform */}
        <path
          d="M11 11h7.5c5.2 0 9.5 4 9.5 9s-4.3 9-9.5 9H11z"
          fill="none"
          stroke="#0D0E12"
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* Inner D slot */}
        <path
          d="M14.5 14.5h3.8c2.8 0 5.2 2.5 5.2 5.5s-2.4 5.5-5.2 5.5H14.5z"
          fill="#0D0E12"
          opacity="0.5"
        />
        {/* Accent corner dot */}
        <circle cx="31" cy="9" r="2.5" fill="rgba(255,255,255,0.75)" />
      </svg>

      {showText && (
        <span style={{
          fontSize: Math.round(size * 0.52) + 'px',
          fontWeight: 800,
          letterSpacing: '-0.05em',
          lineHeight: 1,
          userSelect: 'none',
        }}>
          <span style={{ color: '#FFFFFF' }}>DIG</span>
          <span style={{
            color: '#10B981',
            textShadow: '0 0 12px rgba(16,185,129,0.5)',
          }}>IT</span>
        </span>
      )}
    </div>
  )
}
