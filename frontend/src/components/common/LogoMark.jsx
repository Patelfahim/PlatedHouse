export default function LogoMark({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ph-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d4af37" />
          <stop offset="50%" stopColor="#ffe088" />
          <stop offset="100%" stopColor="#d4af37" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="33" r="21" fill="black" stroke="url(#ph-logo-gradient)" strokeWidth="2.5" />
      <text
        x="32"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="21"
        fontWeight="700"
        fill="url(#ph-logo-gradient)"
        letterSpacing="0.5"
      >
        PH
      </text>
      <path
        d="M47 14 L48.6 17.8 L52.5 19.3 L48.6 20.8 L47 24.6 L45.4 20.8 L41.5 19.3 L45.4 17.8 Z"
        fill="url(#ph-logo-gradient)"
      />
    </svg>
  );
}

