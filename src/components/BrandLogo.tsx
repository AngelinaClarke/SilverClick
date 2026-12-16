import React, { useId } from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
  title?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 34,
  className = "",
  title = "SilverClick",
}) => {
  const uid = useId().replace(/:/g, "");
  const bgId = `sc-bg-${uid}`;
  const silverId = `sc-silver-${uid}`;
  const goldId = `sc-gold-${uid}`;
  const rippleId = `sc-ripple-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={bgId} x1="12" y1="10" x2="116" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#092334" />
          <stop offset="55%" stopColor="#0c6e72" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
        <linearGradient id={silverId} x1="26" y1="18" x2="102" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id={goldId} x1="48" y1="42" x2="94" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <radialGradient id={rippleId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Rounded App Badge Frame */}
      <rect width="128" height="128" rx="30" fill={`url(#${bgId})`} />
      <rect
        x="3"
        y="3"
        width="122"
        height="122"
        rx="27"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="2"
      />

      {/* Brushed Silver Protective Crest */}
      <path
        d="M64 20 L100 34.5 V62.5 C100 84.5 84.5 102.5 64 109 C43.5 102.5 28 84.5 28 62.5 V34.5 Z"
        fill="rgba(255,255,255,0.08)"
        stroke={`url(#${silverId})`}
        strokeWidth="5.5"
        strokeLinejoin="round"
      />

      {/* Luminous Click Target & Concentric Tap Ripples */}
      <circle cx="58" cy="56" r="21" fill={`url(#${rippleId})`} />
      <path
        d="M42.5 56 A15.5 15.5 0 1 1 65.5 69.5"
        stroke="#fde68a"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="58" cy="56" r="5.5" fill={`url(#${goldId})`} />

      {/* Guiding Click Pointer Overlapping the Crest */}
      <path
        d="M59 56 L72 93 L78 78.5 L92.5 72.5 Z"
        fill={`url(#${silverId})`}
        stroke="#092334"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M78 78.5 L88.5 89"
        stroke={`url(#${goldId})`}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
};
