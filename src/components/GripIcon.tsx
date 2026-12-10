import type { ReactElement } from 'react';
import type { GripIconId } from '../models/grips';

/** Cable attachments on a 48 × 48 grid. All hang from the same ring, which stands for the cable. */
const PATHS: Record<GripIconId, ReactElement> = {
  'straight-bar': <path d="M24 14v10M6 24h36M6 20v8M42 20v8" />,
  'revolving-straight-bar': (
    <>
      <path d="M24 14v6M6 24h12M30 24h12M6 20v8M42 20v8" />
      <rect x="18" y="20" width="12" height="8" rx="2" />
      <path d="M15 33c4 5 14 5 18 0M33 38v-5h-5" />
    </>
  ),
  'lat-bar': <path d="M24 14v5M3 31l8-12h26l8 12" />,
  'pro-lat-bar': <path d="M24 14v5M4 32v-6l8-7h24l8 7v6M4 32h5M39 32h5M17 19v9M31 19v9" />,
  'multi-grip-lat-bar': <path d="M24 14v5M3 31l8-12h26l8 12M15 19v10M21 19v10M27 19v10M33 19v10" />,
  'ez-bar': <path d="M24 14v8M3 25h6l5 5 6-8h8l6 8 5-5h6" />,
  'v-bar': <path d="M24 14 10 34M24 14l14 20M6 31l8 6M42 31l-8 6" />,
  'triangle-handle': <path d="M24 14 10 38h28L24 14M18 25v13M30 25v13" />,
  rope: (
    <>
      <path d="M24 14c-1 9-9 10-10 20M24 14c1 9 9 10 10 20" />
      <circle cx="14" cy="38" r="3.5" />
      <circle cx="34" cy="38" r="3.5" />
    </>
  ),
  'twin-ropes': (
    <>
      <path d="M24 14v4M11 18h26M11 18c-4 6 4 10 0 16M37 18c4 6-4 10 0 16" />
      <circle cx="11" cy="38" r="3.5" />
      <circle cx="37" cy="38" r="3.5" />
    </>
  ),
  'd-handle': (
    <>
      <path d="M24 14 12 27v7M24 14l12 13v7" />
      <rect x="10" y="33" width="28" height="7" rx="3.5" />
    </>
  ),
  'stirrup-handle': (
    <>
      <path d="M24 14c-8 1-12 8-12 20M24 14c8 1 12 8 12 20" />
      <path d="M9 34h30M14 39h20" />
    </>
  ),
  'ankle-strap': (
    <>
      <path d="M20 22v-4a4 4 0 0 1 8 0v4" />
      <rect x="7" y="22" width="34" height="15" rx="7.5" />
      <path d="M31 22v15M13 29.5h11" />
    </>
  ),
  'mag-wide-neutral': <path d="M24 14v4M5 24c8-8 30-8 38 0M5 20v17M43 20v17M2 37h6M40 37h6" />,
  'mag-medium-neutral': <path d="M24 14v4M11 23c6-7 20-7 26 0M11 20v17M37 20v17M8 37h6M34 37h6" />,
  'mag-close-neutral': <path d="M24 14v4M17 22c3-5 11-5 14 0M17 20v17M31 20v17M14 37h6M28 37h6" />,
  'mag-overhand': (
    <>
      <path d="M24 14v4M10 29c2-15 26-15 28 0" />
      <rect x="3" y="29" width="14" height="6" rx="3" />
      <rect x="31" y="29" width="14" height="6" rx="3" />
    </>
  ),
  none: (
    <>
      <path d="M24 14v4" />
      <rect x="17" y="18" width="14" height="22" rx="7" />
      <path d="M31 25v8" strokeWidth="5" />
    </>
  ),
};

/** Always decorative: the name of the grip stands next to it. */
export function GripIcon({ id, size = 28 }: { id: GripIconId; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="24" cy="10" r="4" />
      {PATHS[id]}
    </svg>
  );
}
