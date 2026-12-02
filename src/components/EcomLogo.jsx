import { useId } from 'react'

export function EcomLogo({ className = '', animated = false }) {
  const uid = useId().replace(/:/g, '')
  const purpleFillId = `${uid}-purple-fill`
  const purpleShineId = `${uid}-purple-shine`
  const chromeFillId = `${uid}-chrome-fill`
  const glowId = `${uid}-soft-glow`

  return (
    <svg
      className={`ecom-logo-svg ${animated ? 'is-animated' : ''} ${className}`.trim()}
      viewBox="0 0 292 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="eCOM"
    >
      <defs>
        <linearGradient id={purpleFillId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5e9ff" />
          <stop offset="18%" stopColor="#c084fc" />
          <stop offset="48%" stopColor="#7c2ae8" />
          <stop offset="76%" stopColor="#4c11a8" />
          <stop offset="100%" stopColor="#b06cff" />
        </linearGradient>

        <linearGradient id={purpleShineId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="40%" stopColor="#e9d5ff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#3b0764" stopOpacity="0.25" />
        </linearGradient>

        <linearGradient id={chromeFillId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="32%" stopColor="#f5f3ff" />
          <stop offset="56%" stopColor="#cbc3df" />
          <stop offset="82%" stopColor="#ede9fe" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>

        <filter id={glowId} x="-18%" y="-30%" width="136%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#a855f7" floodOpacity="0.55" />
        </filter>
      </defs>

      <g filter={`url(#${glowId})`}>
        {/* Letter e */}
        <g className="logo-glyph glyph-e">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M18 7H49C57.284 7 64 13.716 64 22V32.5H15V36C15 38.485 17.015 40.5 19.5 40.5H62V50H18C9.716 50 3 43.284 3 35V22C3 13.716 9.716 7 18 7ZM19.5 16C17.015 16 15 18.015 15 20.5V24H52.5V20.5C52.5 18.015 50.485 16 48 16H19.5Z"
            fill={`url(#${purpleFillId})`}
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M18 7H49C57.284 7 64 13.716 64 22V32.5H15V36C15 38.485 17.015 40.5 19.5 40.5H62V50H18C9.716 50 3 43.284 3 35V22C3 13.716 9.716 7 18 7ZM19.5 16C17.015 16 15 18.015 15 20.5V24H52.5V20.5C52.5 18.015 50.485 16 48 16H19.5Z"
            fill={`url(#${purpleShineId})`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.7"
          />
        </g>

        {/* Letter C */}
        <g className="logo-glyph glyph-c">
          <path
            d="M87 7H128V16.5H88.5C85.739 16.5 83.5 18.739 83.5 21.5V35.5C83.5 38.261 85.739 40.5 88.5 40.5H128V50H87C78.716 50 72 43.284 72 35V22C72 13.716 78.716 7 87 7Z"
            fill={`url(#${chromeFillId})`}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="0.6"
          />
        </g>

        {/* Letter O */}
        <g className="logo-glyph glyph-o">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M151 7H183C191.284 7 198 13.716 198 22V35C198 43.284 191.284 50 183 50H151C142.716 50 136 43.284 136 35V22C136 13.716 142.716 7 151 7ZM152.5 16.5C149.739 16.5 147.5 18.739 147.5 21.5V35.5C147.5 38.261 149.739 40.5 152.5 40.5H181.5C184.261 40.5 186.5 38.261 186.5 35.5V21.5C186.5 18.739 184.261 16.5 181.5 16.5H152.5Z"
            fill={`url(#${chromeFillId})`}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="0.6"
          />
        </g>

        {/* Letter M */}
        <g className="logo-glyph glyph-m">
          <path
            d="M219.5 7H259.5C267.508 7 274 13.492 274 21.5V50H262.8V21.5C262.8 18.739 260.561 16.5 257.8 16.5H245.5V50H234.5V16.5H222.2C219.439 16.5 217.2 18.739 217.2 21.5V50H206V21.5C206 13.492 212.492 7 219.5 7Z"
            fill={`url(#${chromeFillId})`}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="0.6"
          />
        </g>

        {/* Registered mark ® */}
        <g className="logo-glyph glyph-reg">
          <circle cx="283" cy="11.5" r="4.2" stroke="#e9d5ff" strokeWidth="1" opacity="0.85" />
          <text
            x="283"
            y="13.8"
            textAnchor="middle"
            fill="#f5f3ff"
            fontSize="5.8"
            fontFamily="Space Grotesk, sans-serif"
            fontWeight="700"
            opacity="0.9"
          >
            R
          </text>
        </g>
      </g>
    </svg>
  )
}
