/**
 * Subtle animated topographic wireframe contours for the deep-black hero.
 * Dramatic restrained orange-red and warm charcoal vector curves.
 */
export default function HeroContours({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="flameContourA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF4D2E" stopOpacity="0" />
          <stop offset="44%" stopColor="#FF4D2E" stopOpacity="0.38" />
          <stop offset="78%" stopColor="#FF8A5B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FF8A5B" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="flameContourB" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F5F3EF" stopOpacity="0" />
          <stop offset="42%" stopColor="#F5F3EF" stopOpacity="0.18" />
          <stop offset="74%" stopColor="#FF4D2E" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FF4D2E" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="flameContourMask" cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <mask id="flameHeroContourFade">
          <rect width="1440" height="900" fill="url(#flameContourMask)" />
        </mask>
      </defs>

      <g mask="url(#flameHeroContourFade)">
        <path
          d="M720 120C900 108 1068 228 1094 404C1120 580 996 734 812 768C628 802 424 714 366 544C308 374 374 212 532 152C596 128 658 124 720 120Z"
          stroke="url(#flameContourA)"
          strokeWidth="1.25"
          className="hero-contour-line"
        />
        <path
          d="M720 184C860 175 992 270 1012 412C1032 554 934 674 790 700C646 726 486 656 440 520C394 384 446 258 570 210C620 191 670 187 720 184Z"
          stroke="url(#flameContourB)"
          strokeWidth="1.15"
          className="hero-contour-line hero-contour-delay-1"
        />
        <path
          d="M720 250C820 244 914 314 928 418C942 522 872 608 770 626C668 644 552 594 520 496C488 398 524 306 614 270C650 256 686 252 720 250Z"
          stroke="url(#flameContourA)"
          strokeWidth="1.05"
          strokeDasharray="6 10"
          className="hero-contour-line hero-contour-delay-2"
        />
        <path
          d="M720 56C956 40 1168 188 1202 406C1236 624 1080 808 852 846C624 884 366 778 288 572C210 366 290 164 484 96C564 68 644 61 720 56Z"
          stroke="url(#flameContourB)"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          className="hero-contour-line hero-contour-delay-3"
        />
        <path
          d="M-40 520C220 462 420 330 700 326C980 322 1170 464 1480 402"
          stroke="url(#flameContourA)"
          strokeWidth="1"
          className="hero-contour-wave"
        />
        <path
          d="M-20 584C240 518 456 392 732 388C1008 384 1192 522 1500 466"
          stroke="url(#flameContourB)"
          strokeWidth="0.9"
          className="hero-contour-wave hero-contour-delay-2"
        />
        <path
          d="M-60 650C210 584 440 460 726 452C1012 444 1216 588 1520 538"
          stroke="url(#flameContourA)"
          strokeWidth="0.8"
          strokeOpacity="0.55"
          className="hero-contour-wave hero-contour-delay-3"
        />
      </g>
    </svg>
  );
}
