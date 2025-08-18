export default function BlueLoader({ size = 80, ariaLabel = "Loading" }) {
  const s = { width: size, height: size }

  return (
    <div className="inline-flex items-center justify-center" style={s} role="status" aria-label={ariaLabel}>
      {/* Glow */}
      <svg
        viewBox="0 0 100 100"
        className="absolute blur-[6px] opacity-60"
        style={s}
        aria-hidden
      >
        <defs>
          <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0ea5e9" /> {/* sky-500 */}
            <stop offset="100%" stopColor="#0b3b8a" /> {/* dark blue */}
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="36"
          stroke="url(#glowGrad)"
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="220 70"
        >
          <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="1.2s" repeatCount="indefinite" />
        </circle>
      </svg>

      {/* Sharp ring */}
      <svg viewBox="0 0 100 100" style={s} aria-hidden>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0b3b8a" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="36"
          stroke="url(#ringGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="220 70"
        >
          <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="1.2s" repeatCount="indefinite" />
        </circle>
      </svg>

      {/* Center dot for style */}
      <div
        className="absolute rounded-full animate-ping"
        style={{ width: size * 0.12, height: size * 0.12, background: "#0ea5e9" }}
        aria-hidden
      />

      {/* sr-only text for screen readers */}
      <span className="sr-only">{ariaLabel}</span>
    </div>
  )
}
