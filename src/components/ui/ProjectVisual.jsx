/**
 * Bespoke abstract geometric visuals for each project card.
 * Designed strictly as tasteful architectural motifs without fabricating
 * product metrics, dashboards, or unverified technical details.
 */

export default function ProjectVisual({ visualKey, className = '' }) {
  if (visualKey === 'rentflow') {
    return (
      <div
        aria-hidden="true"
        className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0B171D] via-[#080D14] to-[#0B0C14] ${className}`}
      >
        <div className="bg-fine-grid absolute inset-0 opacity-60" />
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#93C5FD]/15 blur-3xl transition-transform duration-700 group-hover:scale-125" />
        <div className="absolute -bottom-10 left-4 h-36 w-36 rounded-full bg-[#3B82F6]/10 blur-3xl" />

        {/* Architectural isometric property blocks */}
        <svg
          viewBox="0 0 360 210"
          className="relative h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Base isometric plane */}
          <path
            d="M180 182L302 122L180 62L58 122L180 182Z"
            stroke="rgba(147,197,253,0.16)"
            strokeWidth="1"
            fill="rgba(147,197,253,0.03)"
          />
          <path
            d="M180 166L278 118L180 70L82 118L180 166Z"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.8"
            strokeDasharray="3 4"
          />

          {/* Left architectural tower */}
          <g>
            <path
              d="M108 114L142 97L176 114L142 131L108 114Z"
              fill="rgba(147,197,253,0.22)"
              stroke="rgba(147,197,253,0.48)"
              strokeWidth="1"
            />
            <path
              d="M108 114L142 131V162L108 145V114Z"
              fill="rgba(15,23,42,0.85)"
              stroke="rgba(147,197,253,0.28)"
              strokeWidth="1"
            />
            <path
              d="M176 114L142 131V162L176 145V114Z"
              fill="rgba(30,41,59,0.75)"
              stroke="rgba(147,197,253,0.22)"
              strokeWidth="1"
            />
          </g>

          {/* Main center-right tower */}
          <g className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
            <path
              d="M168 68L208 48L248 68L208 88L168 68Z"
              fill="rgba(147,197,253,0.26)"
              stroke="rgba(219,234,254,0.65)"
              strokeWidth="1.1"
            />
            <path
              d="M168 68L208 88V154L168 134V68Z"
              fill="rgba(11,18,32,0.92)"
              stroke="rgba(147,197,253,0.34)"
              strokeWidth="1"
            />
            <path
              d="M248 68L208 88V154L248 134V68Z"
              fill="rgba(23,37,64,0.82)"
              stroke="rgba(147,197,253,0.26)"
              strokeWidth="1"
            />
            {/* Minimal structural horizontal floors */}
            <path
              d="M168 90L208 110L248 90"
              stroke="rgba(147,197,253,0.25)"
              strokeWidth="0.9"
            />
            <path
              d="M168 112L208 132L248 112"
              stroke="rgba(147,197,253,0.2)"
              strokeWidth="0.9"
            />
          </g>

          {/* Connecting node arc */}
          <path
            d="M142 96C156 76 184 56 208 48"
            stroke="rgba(219,234,254,0.45)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <circle cx="142" cy="96" r="3" fill="#93C5FD" />
          <circle cx="208" cy="48" r="3.5" fill="#DBEAFE" />
        </svg>
      </div>
    );
  }

  if (visualKey === 'hearus') {
    return (
      <div
        aria-hidden="true"
        className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#140F1C] via-[#090D14] to-[#070B11] ${className}`}
      >
        <div className="bg-grain absolute inset-0 opacity-70" />
        <div className="absolute -right-8 top-6 h-44 w-44 rounded-full bg-[#E5C9A2]/14 blur-3xl transition-transform duration-700 group-hover:scale-125" />
        <div className="absolute -bottom-10 left-8 h-36 w-36 rounded-full bg-[#D6B98C]/10 blur-3xl" />

        {/* Concentric acoustic / gesture wave motif */}
        <svg
          viewBox="0 0 360 210"
          className="relative h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Concentric pulse arcs */}
          <circle
            cx="180"
            cy="108"
            r="34"
            stroke="rgba(229,201,162,0.52)"
            strokeWidth="1.2"
          />
          <circle
            cx="180"
            cy="108"
            r="56"
            stroke="rgba(229,201,162,0.28)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="180"
            cy="108"
            r="80"
            stroke="rgba(229,201,162,0.16)"
            strokeWidth="0.9"
          />
          <circle
            cx="180"
            cy="108"
            r="104"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="0.8"
          />

          {/* Expressive wave curves */}
          <path
            d="M36 108C72 108 86 64 118 64C150 64 152 148 180 148C208 148 212 64 242 64C274 64 288 108 324 108"
            stroke="url(#hearusWave)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M48 108C84 108 98 82 128 82C158 82 158 134 180 134C202 134 202 82 232 82C262 82 276 108 312 108"
            stroke="rgba(229,201,162,0.32)"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Gesture node points */}
          <circle cx="180" cy="108" r="5" fill="#E5C9A2" />
          <circle cx="180" cy="108" r="10" fill="rgba(229,201,162,0.18)" />
          <circle cx="118" cy="64" r="3" fill="#F3E5D0" />
          <circle cx="242" cy="64" r="3" fill="#F3E5D0" />
          <circle cx="146" cy="108" r="2.2" fill="rgba(229,201,162,0.75)" />
          <circle cx="214" cy="108" r="2.2" fill="rgba(229,201,162,0.75)" />

          <defs>
            <linearGradient id="hearusWave" x1="36" y1="108" x2="324" y2="108">
              <stop offset="0%" stopColor="rgba(229,201,162,0)" />
              <stop offset="30%" stopColor="rgba(229,201,162,0.85)" />
              <stop offset="50%" stopColor="rgba(255,244,226,0.95)" />
              <stop offset="70%" stopColor="rgba(229,201,162,0.85)" />
              <stop offset="100%" stopColor="rgba(229,201,162,0)" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  // CitiSphere — connected civic & workforce node lattice
  return (
    <div
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0E1320] via-[#090D14] to-[#130E1D] ${className}`}
    >
      <div className="bg-fine-grid absolute inset-0 opacity-50" />
      <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A5B4FC]/14 blur-3xl transition-transform duration-700 group-hover:scale-125" />

      <svg
        viewBox="0 0 360 210"
        className="relative h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Orbital sphere meridian rings */}
        <ellipse
          cx="180"
          cy="105"
          rx="102"
          ry="42"
          stroke="rgba(165,180,252,0.2)"
          strokeWidth="1"
        />
        <ellipse
          cx="180"
          cy="105"
          rx="62"
          ry="74"
          stroke="rgba(165,180,252,0.22)"
          strokeWidth="1"
          transform="rotate(-18 180 105)"
        />
        <circle
          cx="180"
          cy="105"
          r="66"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Interconnected network lines */}
        <g stroke="rgba(165,180,252,0.34)" strokeWidth="1">
          <line x1="180" y1="105" x2="112" y2="74" />
          <line x1="180" y1="105" x2="246" y2="78" />
          <line x1="180" y1="105" x2="132" y2="146" />
          <line x1="180" y1="105" x2="232" y2="142" />
          <line x1="112" y1="74" x2="180" y2="42" />
          <line x1="246" y1="78" x2="180" y2="42" />
          <line x1="112" y1="74" x2="132" y2="146" />
          <line x1="246" y1="78" x2="232" y2="142" />
          <line x1="132" y1="146" x2="232" y2="142" />
        </g>

        {/* Civic & workforce nodes */}
        <circle cx="180" cy="105" r="7" fill="rgba(165,180,252,0.22)" stroke="#C7D2FE" strokeWidth="1.2" />
        <circle cx="180" cy="105" r="2.8" fill="#EEF2FF" />
        <circle cx="180" cy="42" r="3.2" fill="#A5B4FC" />
        <circle cx="112" cy="74" r="3.5" fill="#C7D2FE" />
        <circle cx="246" cy="78" r="3.5" fill="#93C5FD" />
        <circle cx="132" cy="146" r="3" fill="#A5B4FC" />
        <circle cx="232" cy="142" r="3" fill="#C7D2FE" />
        <circle cx="78" cy="105" r="2" fill="rgba(229,201,162,0.75)" />
        <circle cx="282" cy="105" r="2" fill="rgba(229,201,162,0.75)" />
      </svg>
    </div>
  );
}
