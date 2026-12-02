export function PlasmaBackdrop() {
  return (
    <div className="plasma-backdrop" aria-hidden="true">
      {/* Subtle central volumetric depth & event stage light shafts */}
      <div className="ambient-stage-glow" />
      <div className="ambient-rays" />

      {/* Top sweeping luminous plasma wave */}
      <svg
        className="wave-svg wave-top"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="top-violet-wash" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b2cf5" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#6c1ce0" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#9d4edd" stopOpacity="0.88" />
          </linearGradient>

          <linearGradient id="top-beam-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#e9d5ff" stopOpacity="0.98" />
            <stop offset="65%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d8b4fe" stopOpacity="0.85" />
          </linearGradient>

          <filter id="wave-bloom-wide" x="-20%" y="-60%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="42" />
          </filter>

          <filter id="wave-bloom-mid" x="-20%" y="-50%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="16" />
          </filter>

          <filter id="wave-bloom-tight" x="-10%" y="-30%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        {/* Saturated electric purple fill above the sweeping ridge */}
        <path
          d="M-60 -20 H1500 V155 C1220 225, 910 218, 560 158 C310 115, 110 95, -60 140 Z"
          fill="url(#top-violet-wash)"
          filter="url(#wave-bloom-mid)"
        />

        {/* Wide electric violet aura spilling downward into the dark core */}
        <path
          d="M-40 132 C230 92, 510 198, 860 202 C1120 205, 1300 172, 1480 135"
          stroke="#9333ea"
          strokeWidth="95"
          fill="none"
          opacity="0.72"
          filter="url(#wave-bloom-wide)"
        />

        {/* Mid lavender plasma haze */}
        <path
          d="M-40 132 C230 92, 510 198, 860 202 C1120 205, 1300 172, 1480 135"
          stroke="#d8b4fe"
          strokeWidth="26"
          fill="none"
          opacity="0.78"
          filter="url(#wave-bloom-mid)"
        />

        {/* Tight radiant neon halo */}
        <path
          d="M-40 132 C230 92, 510 198, 860 202 C1120 205, 1300 172, 1480 135"
          stroke="url(#top-beam-grad)"
          strokeWidth="9"
          fill="none"
          opacity="0.92"
          filter="url(#wave-bloom-tight)"
        />

        {/* Razor-sharp white plasma core filament */}
        <path
          d="M-40 132 C230 92, 510 198, 860 202 C1120 205, 1300 172, 1480 135"
          stroke="#ffffff"
          strokeWidth="2.4"
          fill="none"
          opacity="0.95"
        />
      </svg>

      {/* Bottom sweeping luminous plasma wave */}
      <svg
        className="wave-svg wave-bottom"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="bottom-violet-wash" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9333ea" stopOpacity="0.94" />
            <stop offset="52%" stopColor="#6d20e6" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#8b2cf5" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id="bottom-beam-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e9d5ff" stopOpacity="0.9" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.98" />
            <stop offset="75%" stopColor="#f3e8ff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.92" />
          </linearGradient>

          <filter id="bwave-bloom-wide" x="-20%" y="-60%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="44" />
          </filter>

          <filter id="bwave-bloom-mid" x="-20%" y="-50%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="16" />
          </filter>

          <filter id="bwave-bloom-tight" x="-10%" y="-30%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        {/* Saturated electric purple fill below the sweeping ridge */}
        <path
          d="M-60 225 C220 148, 560 155, 920 220 C1160 264, 1340 245, 1500 185 V380 H-60 Z"
          fill="url(#bottom-violet-wash)"
          filter="url(#bwave-bloom-mid)"
        />

        {/* Wide electric violet glow spilling upward */}
        <path
          d="M-40 228 C250 152, 570 156, 930 224 C1165 268, 1335 244, 1480 188"
          stroke="#8b2cf5"
          strokeWidth="98"
          fill="none"
          opacity="0.76"
          filter="url(#bwave-bloom-wide)"
        />

        {/* Mid lavender haze */}
        <path
          d="M-40 228 C250 152, 570 156, 930 224 C1165 268, 1335 244, 1480 188"
          stroke="#e9d5ff"
          strokeWidth="26"
          fill="none"
          opacity="0.82"
          filter="url(#bwave-bloom-mid)"
        />

        {/* Tight white-lavender neon halo */}
        <path
          d="M-40 228 C250 152, 570 156, 930 224 C1165 268, 1335 244, 1480 188"
          stroke="url(#bottom-beam-grad)"
          strokeWidth="9"
          fill="none"
          opacity="0.94"
          filter="url(#bwave-bloom-tight)"
        />

        {/* Crisp luminous white plasma filament */}
        <path
          d="M-40 228 C250 152, 570 156, 930 224 C1165 268, 1335 244, 1480 188"
          stroke="#ffffff"
          strokeWidth="2.4"
          fill="none"
          opacity="0.96"
        />
      </svg>

      {/* High-frequency stippled / airbrush film grain texture matching the reference artwork */}
      <svg className="grain-layer" xmlns="http://www.w3.org/2000/svg">
        <filter id="stipple-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.55" intercept="-0.28" />
            <feFuncG type="linear" slope="1.55" intercept="-0.28" />
            <feFuncB type="linear" slope="1.55" intercept="-0.28" />
          </feComponentTransfer>
        </filter>
        <rect width="100%" height="100%" filter="url(#stipple-grain)" />
      </svg>
    </div>
  )
}
