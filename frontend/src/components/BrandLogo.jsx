import React from 'react';

const BrandLogo = ({ size = 38 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    style={{ flexShrink: 0 }}
  >
    <defs>
      <linearGradient id="brandNavyGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="var(--navy-950, #06142e)" />
        <stop offset="100%" stopColor="var(--navy-800, #132f63)" />
      </linearGradient>
      <linearGradient id="brandGoldGrad" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="55%" stopColor="var(--gold-500, #d4af37)" />
        <stop offset="100%" stopColor="var(--gold-600, #b8911f)" />
      </linearGradient>
    </defs>
    <rect
      x="2"
      y="2"
      width="60"
      height="60"
      rx="14"
      fill="url(#brandNavyGrad)"
      stroke="url(#brandGoldGrad)"
      strokeWidth="2.8"
    />
    <path d="M22 16L26 11L32 15L38 11L42 16H22Z" fill="url(#brandGoldGrad)" />
    <path
      d="M13 33L32 19L51 33"
      stroke="url(#brandGoldGrad)"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19 31V49H45V31"
      stroke="#ffffff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="28" y="37" width="8" height="12" rx="1.5" fill="url(#brandGoldGrad)" />
    <rect x="22" y="34" width="4" height="4" rx="0.8" fill="#ffffff" />
    <rect x="38" y="34" width="4" height="4" rx="0.8" fill="#ffffff" />
    <path d="M14 52H50" stroke="url(#brandGoldGrad)" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export default BrandLogo;
