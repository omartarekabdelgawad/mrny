// MRNY machine icons as a React component (View layer).
// Frame lines use `currentColor` (set it to the accent). Pads and plates use CSS classes:
//   .machine-icon .mi-pad   { fill: var(--icon-pad); }   /* #0E3A42 */
//   .machine-icon .mi-plate { fill: var(--icon-plate); } /* #1D5560 */
import type { ReactElement, SVGProps } from 'react';
import type { MachineIconId } from '../models/machineIcons';

const PATHS: Record<MachineIconId, ReactElement> = {
  'bench-press': (
    <>
      <path d="M4 60h56" /><rect x="10" y="38" width="44" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M16 43v17M48 43v17" /><path d="M20 38V15M44 38V15" /><path d="M20 19h3v-3M44 19h-3v-3" /><path d="M5 16h54" strokeWidth="2.5" /><g className="mi-plate" stroke="none"><rect x="7" y="7" width="4" height="18" rx="1" /><rect x="12" y="10" width="3" height="12" rx="1" /><rect x="53" y="7" width="4" height="18" rx="1" /><rect x="49" y="10" width="3" height="12" rx="1" /></g>
    </>
  ),
  'incline-bench': (
    <>
      <path d="M4 60h56" /><circle cx="9" cy="14" r="7" className="mi-plate" stroke="none" /><circle cx="9" cy="14" r="1.6" /><path d="M9 21v39" /><polygon points="26,41.5 13,23.5 9,26.5 22,44.5" className="mi-pad" strokeWidth="1.5" /><rect x="24" y="42" width="16" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M32 47v13M18 38v22" />
    </>
  ),
  'adjustable-bench': (
    <>
      <path d="M6 60h52" /><polygon points="30.4,41.3 22.4,13.3 17.6,14.7 25.6,42.7" className="mi-pad" strokeWidth="1.5" /><rect x="30" y="40" width="18" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M26 45 16 60M44 45l6 15" /><path d="M28 47l5 6" strokeWidth="1.2" /><path d="M30 45v4M34 45v3" strokeWidth="1.2" />
    </>
  ),
  'barbell': (
    <>
      <path d="M4 32h56" strokeWidth="2.5" /><g className="mi-plate" stroke="none"><rect x="10" y="18" width="5" height="28" rx="1" /><rect x="16" y="22" width="4" height="20" rx="1" /><rect x="49" y="18" width="5" height="28" rx="1" /><rect x="44" y="22" width="4" height="20" rx="1" /></g><path d="M22 27v10M42 27v10" /><path d="M28 32h8" strokeWidth="3.5" />
    </>
  ),
  'dumbbell': (
    <>
      <path d="M22 32h20" strokeWidth="3" /><rect x="12" y="20" width="10" height="24" rx="3" className="mi-plate" strokeWidth="1.5" /><rect x="42" y="20" width="10" height="24" rx="3" className="mi-plate" strokeWidth="1.5" /><rect x="7" y="24" width="5" height="16" rx="2" className="mi-plate" strokeWidth="1.5" /><rect x="52" y="24" width="5" height="16" rx="2" className="mi-plate" strokeWidth="1.5" />
    </>
  ),
  'ez-bar': (
    <>
      <path d="M4 32h14l4-5 5 10 5-10 5 10 5-10 4 5h14" strokeWidth="2.5" /><g className="mi-plate" stroke="none"><rect x="6" y="20" width="4" height="24" rx="1" /><rect x="54" y="20" width="4" height="24" rx="1" /></g><path d="M13 27v10M51 27v10" />
    </>
  ),
  'kettlebell': (
    <>
      <path d="M22 28V19a10 10 0 0 1 20 0v9" strokeWidth="2.5" /><circle cx="32" cy="40" r="15" className="mi-plate" /><path d="M23 55h18" /><path d="M26 18a6 6 0 0 1 12 0v8" strokeWidth="1.2" />
    </>
  ),
  'squat-rack': (
    <>
      <path d="M12 60V6M52 60V6M12 6h40" /><path d="M6 60h12M46 60h12" /><path d="M12 22h4v-3M52 22h-4v-3" /><path d="M12 44h8M44 44h8" strokeWidth="2.5" /><path d="M4 21h56" strokeWidth="2.5" /><g className="mi-plate" stroke="none"><rect x="4" y="13" width="4" height="16" rx="1" /><rect x="56" y="13" width="4" height="16" rx="1" /></g>
    </>
  ),
  'smith-machine': (
    <>
      <path d="M4 60h56" /><path d="M10 60V6M54 60V6M10 6h44" /><path d="M18 8v52M46 8v52" strokeWidth="1.2" /><path d="M6 30h52" strokeWidth="2.5" /><rect x="16" y="27" width="4" height="6" rx="1" className="mi-pad" strokeWidth="1.5" /><rect x="44" y="27" width="4" height="6" rx="1" className="mi-pad" strokeWidth="1.5" /><g className="mi-plate" stroke="none"><rect x="6" y="22" width="4" height="16" rx="1" /><rect x="54" y="22" width="4" height="16" rx="1" /></g><rect x="21" y="48" width="22" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M26 52v8M38 52v8" />
    </>
  ),
  'preacher-curl': (
    <>
      <path d="M4 60h56" /><polygon points="18,30 40,22 42,27 22,36" className="mi-pad" strokeWidth="1.5" /><path d="M30 31v29" /><rect x="6" y="44" width="16" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M14 48v12" /><path d="M41 22v-4" /><circle cx="45" cy="15" r="5" className="mi-plate" stroke="none" /><circle cx="45" cy="15" r="1.5" />
    </>
  ),
  'pull-up-station': (
    <>
      <path d="M6 60h52" /><path d="M14 60V10M50 60V10" /><path d="M8 10h48" strokeWidth="2.5" /><path d="M14 10 8 5M50 10l6-5" /><path d="M14 32H5M50 32h9" strokeWidth="2.5" /><rect x="26" y="20" width="12" height="18" rx="3" className="mi-pad" strokeWidth="1.5" /><path d="M14 29h12M38 29h12" />
    </>
  ),
  'dip-station': (
    <>
      <path d="M8 60h48" /><path d="M18 60V26M46 60V26" /><path d="M18 44h28" /><path d="M18 26H8M46 26h10" strokeWidth="2.5" /><rect x="4" y="24" width="8" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><rect x="52" y="24" width="8" height="4" rx="2" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'lat-pulldown': (
    <>
      <path d="M6 60h52" /><rect x="40" y="6" width="14" height="54" rx="2" /><g className="mi-plate" stroke="none"><rect x="43" y="36.0" width="8" height="3" rx="1" /><rect x="43" y="40.5" width="8" height="3" rx="1" /><rect x="43" y="45.0" width="8" height="3" rx="1" /><rect x="43" y="49.5" width="8" height="3" rx="1" /><rect x="43" y="54.0" width="8" height="3" rx="1" /></g><path d="M47 9v25" strokeWidth="1.2" /><path d="M40 9H14" /><circle cx="14" cy="12" r="2.5" /><path d="M14 14.5V21" strokeWidth="1.2" /><path d="M3 23c4-3 18-3 22 0" strokeWidth="2.5" /><rect x="9" y="35" width="13" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><rect x="7" y="44" width="17" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M15 49v11" /><path d="M22 37h18M24 52h16" />
    </>
  ),
  'seated-row': (
    <>
      <path d="M4 60h56" /><rect x="4" y="12" width="12" height="48" rx="2" /><g className="mi-plate" stroke="none"><rect x="6.5" y="36.0" width="7" height="3" rx="1" /><rect x="6.5" y="40.5" width="7" height="3" rx="1" /><rect x="6.5" y="45.0" width="7" height="3" rx="1" /><rect x="6.5" y="49.5" width="7" height="3" rx="1" /><rect x="6.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M10 15v19" strokeWidth="1.2" /><circle cx="19" cy="36" r="2" /><path d="M21 36h13" strokeWidth="1.2" /><path d="M34 32l4 4-4 4" /><polygon points="22,38 26,36 29,46 25,48" className="mi-pad" strokeWidth="1.5" /><rect x="38" y="44" width="16" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M22 51h38M24 51v9M56 51v9" />
    </>
  ),
  'cable-station': (
    <>
      <path d="M4 60h56" /><rect x="4" y="6" width="10" height="54" rx="2" /><rect x="50" y="6" width="10" height="54" rx="2" /><g className="mi-plate" stroke="none"><rect x="6" y="40.0" width="6" height="3" rx="1" /><rect x="6" y="44.5" width="6" height="3" rx="1" /><rect x="6" y="49.0" width="6" height="3" rx="1" /><rect x="6" y="53.5" width="6" height="3" rx="1" /></g><g className="mi-plate" stroke="none"><rect x="52" y="40.0" width="6" height="3" rx="1" /><rect x="52" y="44.5" width="6" height="3" rx="1" /><rect x="52" y="49.0" width="6" height="3" rx="1" /><rect x="52" y="53.5" width="6" height="3" rx="1" /></g><path d="M14 8h36" /><circle cx="18" cy="12" r="2" /><circle cx="46" cy="12" r="2" /><path d="M19 14l8 16M45 14l-8 16" strokeWidth="1.2" /><rect x="25" y="30" width="4" height="7" rx="2" className="mi-pad" strokeWidth="1.5" /><rect x="35" y="30" width="4" height="7" rx="2" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'chest-press': (
    <>
      <path d="M6 60h52" /><rect x="44" y="8" width="12" height="52" rx="2" /><g className="mi-plate" stroke="none"><rect x="46.5" y="36.0" width="7" height="3" rx="1" /><rect x="46.5" y="40.5" width="7" height="3" rx="1" /><rect x="46.5" y="45.0" width="7" height="3" rx="1" /><rect x="46.5" y="49.5" width="7" height="3" rx="1" /><rect x="46.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M50 11v23" strokeWidth="1.2" /><path d="M13 14V8h31" /><rect x="9" y="14" width="8" height="26" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="9" y="42" width="19" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M18 47v13M13 40v2" /><circle cx="38" cy="14" r="2" /><path d="M38 16l-8 10h-4" /><rect x="22" y="22" width="4" height="10" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M40 13l4-2" strokeWidth="1.2" />
    </>
  ),
  'pec-deck': (
    <>
      <path d="M8 60h48" /><rect x="27" y="4" width="10" height="56" rx="2" /><path d="M27 9H15v22M37 9h12v22" /><circle cx="27" cy="9" r="1.6" fill="currentColor" /><circle cx="37" cy="9" r="1.6" fill="currentColor" /><rect x="11" y="16" width="7" height="16" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="46" y="16" width="7" height="16" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="25" y="15" width="14" height="23" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="21" y="41" width="22" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M32 46v14" />
    </>
  ),
  'shoulder-press': (
    <>
      <path d="M6 60h52" /><rect x="46" y="8" width="12" height="52" rx="2" /><g className="mi-plate" stroke="none"><rect x="48.5" y="36.0" width="7" height="3" rx="1" /><rect x="48.5" y="40.5" width="7" height="3" rx="1" /><rect x="48.5" y="45.0" width="7" height="3" rx="1" /><rect x="48.5" y="49.5" width="7" height="3" rx="1" /><rect x="48.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M52 11v23" strokeWidth="1.2" /><path d="M22 16v-4h24" /><circle cx="34" cy="12" r="2" /><path d="M32.5 11 18 6" /><rect x="12" y="2" width="4" height="10" rx="2" className="mi-pad" strokeWidth="1.5" /><rect x="18" y="16" width="8" height="24" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="14" y="42" width="18" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M23 47v13" />
    </>
  ),
  'leg-press': (
    <>
      <path d="M4 60h56" /><path d="M20 60 52 16" /><path d="M28 60 58 19" /><circle cx="49" cy="26" r="5" className="mi-plate" stroke="none" /><circle cx="49" cy="26" r="1.5" /><polygon points="34.7,27.7 49.3,38.3 51.1,35.9 36.5,25.3" className="mi-pad" strokeWidth="1.5" /><polygon points="5,30 10,28 16,48 11,50" className="mi-pad" strokeWidth="1.5" /><polygon points="11,48 27,48 27,53 11,53" className="mi-pad" strokeWidth="1.5" /><path d="M15 53v7" />
    </>
  ),
  'hack-squat': (
    <>
      <path d="M4 60h56" /><path d="M18 60 36 6M28 60 46 6" /><polygon points="30.8,46.3 38.8,22.3 31.2,19.7 23.2,43.7" className="mi-pad" strokeWidth="1.5" /><circle cx="37" cy="16" r="3" className="mi-pad" strokeWidth="1.5" /><circle cx="45" cy="28" r="4" className="mi-plate" stroke="none" /><circle cx="45" cy="28" r="1.3" /><polygon points="6,50 24,46 25,50 7,54" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'leg-extension': (
    <>
      <path d="M6 60h52" /><rect x="44" y="12" width="12" height="48" rx="2" /><g className="mi-plate" stroke="none"><rect x="46.5" y="36.0" width="7" height="3" rx="1" /><rect x="46.5" y="40.5" width="7" height="3" rx="1" /><rect x="46.5" y="45.0" width="7" height="3" rx="1" /><rect x="46.5" y="49.5" width="7" height="3" rx="1" /><rect x="46.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M50 15v19" strokeWidth="1.2" /><rect x="8" y="14" width="7" height="25" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="8" y="40" width="23" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M18 45v15" /><circle cx="32" cy="42.5" r="2" /><path d="M32 44.5 36 53" /><circle cx="37.5" cy="56" r="3.5" className="mi-pad" strokeWidth="1.5" /><path d="M34 41 44 30" strokeWidth="1.2" />
    </>
  ),
  'leg-curl': (
    <>
      <path d="M4 60h56" /><rect x="6" y="30" width="34" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M8 30v-4h4" /><path d="M12 35v25M34 35v25" /><circle cx="42" cy="32" r="2" /><path d="M43 30.5 49 22" /><circle cx="50.5" cy="19.5" r="3.5" className="mi-pad" strokeWidth="1.5" /><path d="M43.5 34 52 44" strokeWidth="1.2" /><rect x="48" y="44" width="12" height="16" rx="2" /><g className="mi-plate" stroke="none"><rect x="50.5" y="48" width="7" height="3" rx="1" /><rect x="50.5" y="52.5" width="7" height="3" rx="1" /></g>
    </>
  ),
  'calf-raise': (
    <>
      <path d="M4 60h56" /><rect x="6" y="6" width="12" height="54" rx="2" /><g className="mi-plate" stroke="none"><rect x="8.5" y="36.0" width="7" height="3" rx="1" /><rect x="8.5" y="40.5" width="7" height="3" rx="1" /><rect x="8.5" y="45.0" width="7" height="3" rx="1" /><rect x="8.5" y="49.5" width="7" height="3" rx="1" /><rect x="8.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M12 9v25" strokeWidth="1.2" /><path d="M18 12h30" /><path d="M36 12v4M46 12v4" /><rect x="32" y="16" width="8" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><rect x="42" y="16" width="8" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><rect x="30" y="52" width="22" height="6" rx="1.5" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'hip-abduction': (
    <>
      <path d="M8 60h48" /><rect x="26" y="8" width="12" height="24" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="20" y="34" width="24" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M32 39v21" /><polygon points="8,26 12,24 20,40 16,42" className="mi-pad" strokeWidth="1.5" /><polygon points="56,26 52,24 44,40 48,42" className="mi-pad" strokeWidth="1.5" /><path d="M18 41l-4 9M46 41l4 9M14 50h36" />
    </>
  ),
  'decline-bench': (
    <>
      <path d="M4 60h56" /><polygon points="10,30 46,42 44.4,46.7 8.4,34.7" className="mi-pad" strokeWidth="1.5" /><path d="M10 30 8 26" /><circle cx="7.5" cy="23" r="3" className="mi-pad" strokeWidth="1.5" /><path d="M15 36v24M40 45v15" /><path d="M52 60V20M52 24h-3v-3" /><circle cx="52" cy="14" r="6" className="mi-plate" stroke="none" /><circle cx="52" cy="14" r="1.5" />
    </>
  ),
  'back-extension': (
    <>
      <path d="M4 60h56" /><path d="M10 60 44 20" /><polygon points="39,15 51,25 48,29 36,19" className="mi-pad" strokeWidth="1.5" /><path d="M42 26 50 60" /><circle cx="25" cy="41" r="3" className="mi-pad" strokeWidth="1.5" /><polygon points="12,52 22,46 24,49 14,55" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'ab-crunch': (
    <>
      <path d="M6 60h52" /><rect x="46" y="8" width="12" height="52" rx="2" /><g className="mi-plate" stroke="none"><rect x="48.5" y="36.0" width="7" height="3" rx="1" /><rect x="48.5" y="40.5" width="7" height="3" rx="1" /><rect x="48.5" y="45.0" width="7" height="3" rx="1" /><rect x="48.5" y="49.5" width="7" height="3" rx="1" /><rect x="48.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M52 11v23" strokeWidth="1.2" /><path d="M13 20v-8h33" /><circle cx="24" cy="12" r="2" /><path d="M25.5 13.5 30 21" /><rect x="28" y="21" width="5" height="13" rx="2.5" className="mi-pad" strokeWidth="1.5" /><rect x="9" y="20" width="7" height="20" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="9" y="42" width="18" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M18 47v13" />
    </>
  ),
  'sit-up-bench': (
    <>
      <path d="M4 60h56" /><polygon points="14,28 50,46 48.9,48.2 12.9,30.2" className="mi-pad" strokeWidth="1.5" /><circle cx="10" cy="22" r="3" className="mi-pad" strokeWidth="1.5" /><circle cx="17" cy="19" r="3" className="mi-pad" strokeWidth="1.5" /><path d="M13 25l2 4" /><path d="M18 33v27M44 45v15" />
    </>
  ),
  't-bar-row': (
    <>
      <path d="M4 60h56" /><circle cx="7" cy="57" r="2" /><path d="M9 56 46 28" strokeWidth="2.5" /><rect x="44" y="19" width="5" height="16" rx="1" className="mi-plate" stroke="none" transform="rotate(-37 46.5 27)" /><path d="M34 31l-4-6M34 31l4 6" strokeWidth="2.5" /><rect x="22" y="55" width="18" height="4" rx="1" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'plate-loaded-press': (
    <>
      <path d="M4 60h56" /><path d="M14 14V6h26" /><circle cx="40" cy="6" r="2" /><path d="M41 8 52 60" /><path d="M39 8 36 26h-10" /><path d="M38 17l8 5" strokeWidth="1.5" /><circle cx="47" cy="23" r="7" className="mi-plate" stroke="none" /><circle cx="47" cy="23" r="1.5" /><rect x="22" y="22" width="4" height="10" rx="2" className="mi-pad" strokeWidth="1.5" /><rect x="10" y="14" width="8" height="26" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="10" y="42" width="18" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M19 47v13" />
    </>
  ),
  'plate-loaded-row': (
    <>
      <path d="M4 60h56" /><rect x="26" y="18" width="7" height="20" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="30" y="42" width="16" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M38 47v13" /><path d="M29.5 18V8H12" /><circle cx="12" cy="8" r="2" /><path d="M12 10 6 60" /><path d="M13 10l3 18" /><rect x="14" y="28" width="4" height="10" rx="2" className="mi-pad" strokeWidth="1.5" /><circle cx="8" cy="22" r="6" className="mi-plate" stroke="none" /><circle cx="8" cy="22" r="1.5" />
    </>
  ),
  'seated-calf-raise': (
    <>
      <path d="M4 60h56" /><rect x="6" y="36" width="20" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M16 41v19" /><path d="M54 60V46" /><circle cx="54" cy="46" r="2" /><path d="M52.5 44.5 40 31" /><rect x="26" y="27" width="16" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><circle cx="48" cy="36" r="6" className="mi-plate" stroke="none" /><circle cx="48" cy="36" r="1.5" /><rect x="28" y="52" width="14" height="5" rx="1.5" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'glute-kickback': (
    <>
      <path d="M4 60h56" /><rect x="4" y="12" width="10" height="48" rx="2" /><g className="mi-plate" stroke="none"><rect x="6" y="36.0" width="6" height="3" rx="1" /><rect x="6" y="40.5" width="6" height="3" rx="1" /><rect x="6" y="45.0" width="6" height="3" rx="1" /><rect x="6" y="49.5" width="6" height="3" rx="1" /><rect x="6" y="54.0" width="6" height="3" rx="1" /></g><path d="M14 16h26" /><rect x="24" y="24" width="16" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M32 29v31" /><circle cx="46" cy="38" r="2" /><path d="M46 40v20" /><path d="M47.5 36.5 55 27" /><rect x="53" y="18" width="5" height="11" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M14 30l30 7" strokeWidth="1.2" />
    </>
  ),
  'hip-thrust': (
    <>
      <path d="M4 60h56" /><rect x="6" y="32" width="20" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M10 37v23M22 37v23" /><path d="M30 40h24" strokeWidth="2.5" /><circle cx="42" cy="34" r="8" className="mi-plate" stroke="none" /><circle cx="42" cy="34" r="1.5" /><rect x="36" y="42" width="12" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M54 40v20" />
    </>
  ),
  'belt-squat': (
    <>
      <path d="M4 60h56" /><path d="M8 60V30" /><circle cx="8" cy="30" r="2" /><path d="M10 30h34" strokeWidth="2.5" /><circle cx="50" cy="30" r="6" className="mi-plate" stroke="none" /><circle cx="50" cy="30" r="1.5" /><path d="M32 32v8" strokeWidth="1.2" /><rect x="26" y="40" width="12" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><rect x="16" y="52" width="32" height="5" rx="1.5" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'assisted-pull-up': (
    <>
      <path d="M6 60h52" /><path d="M14 60V8M50 60V8" /><path d="M8 8h48" strokeWidth="2.5" /><path d="M14 26H6M50 26h8" strokeWidth="2.5" /><rect x="24" y="34" width="16" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M32 39v5" strokeWidth="1.2" /><rect x="24" y="44" width="16" height="16" rx="2" /><g className="mi-plate" stroke="none"><rect x="27" y="47" width="10" height="3" rx="1" /><rect x="27" y="51.5" width="10" height="3" rx="1" /><rect x="27" y="56" width="10" height="3" rx="1" /></g>
    </>
  ),
  'seated-dip': (
    <>
      <path d="M6 60h52" /><rect x="44" y="8" width="12" height="52" rx="2" /><g className="mi-plate" stroke="none"><rect x="46.5" y="36.0" width="7" height="3" rx="1" /><rect x="46.5" y="40.5" width="7" height="3" rx="1" /><rect x="46.5" y="45.0" width="7" height="3" rx="1" /><rect x="46.5" y="49.5" width="7" height="3" rx="1" /><rect x="46.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M50 11v23" strokeWidth="1.2" /><path d="M14 14V8h30" /><circle cx="30" cy="8" r="2" /><path d="M30 10v24" /><rect x="28" y="34" width="4" height="9" rx="2" className="mi-pad" strokeWidth="1.5" /><rect x="10" y="14" width="8" height="26" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="10" y="42" width="16" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M18 47v13" />
    </>
  ),
  'bicep-curl-machine': (
    <>
      <path d="M4 60h56" /><rect x="46" y="10" width="12" height="50" rx="2" /><g className="mi-plate" stroke="none"><rect x="48.5" y="36.0" width="7" height="3" rx="1" /><rect x="48.5" y="40.5" width="7" height="3" rx="1" /><rect x="48.5" y="45.0" width="7" height="3" rx="1" /><rect x="48.5" y="49.5" width="7" height="3" rx="1" /><rect x="48.5" y="54.0" width="7" height="3" rx="1" /></g><rect x="6" y="44" width="14" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M13 48v12" /><polygon points="18,32 38,26 40,31 20,37" className="mi-pad" strokeWidth="1.5" /><path d="M29 33v27" /><circle cx="42" cy="28" r="2" /><path d="M41 26 36 15" /><rect x="31" y="10" width="9" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M44 27l2-6" strokeWidth="1.2" />
    </>
  ),
  'tricep-extension-machine': (
    <>
      <path d="M4 60h56" /><rect x="2" y="8" width="10" height="52" rx="2" /><g className="mi-plate" stroke="none"><rect x="4" y="36.0" width="6" height="3" rx="1" /><rect x="4" y="40.5" width="6" height="3" rx="1" /><rect x="4" y="45.0" width="6" height="3" rx="1" /><rect x="4" y="49.5" width="6" height="3" rx="1" /><rect x="4" y="54.0" width="6" height="3" rx="1" /></g><rect x="14" y="44" width="14" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M21 48v12" /><polygon points="24,32 40,26 42,31 26,37" className="mi-pad" strokeWidth="1.5" /><path d="M33 33v27" /><circle cx="44" cy="28" r="2" /><path d="M45.5 29.5 52 41" /><rect x="49" y="41" width="9" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M12 12l31 15" strokeWidth="1.2" />
    </>
  ),
  'lateral-raise-machine': (
    <>
      <path d="M8 60h48" /><rect x="27" y="16" width="10" height="24" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="22" y="42" width="20" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M32 47v13" /><circle cx="22" cy="18" r="2" /><circle cx="42" cy="18" r="2" /><path d="M24 18h3M37 18h3" /><polygon points="20,20 8,28 6,25 18,17" className="mi-pad" strokeWidth="1.5" /><polygon points="44,20 56,28 58,25 46,17" className="mi-pad" strokeWidth="1.5" /><path d="M22 20v4l-6 4M42 20v4l6 4" strokeWidth="1.2" />
    </>
  ),
  'glute-ham-developer': (
    <>
      <path d="M4 60h56" /><rect x="24" y="30" width="16" height="8" rx="4" className="mi-pad" strokeWidth="1.5" /><rect x="52" y="24" width="4" height="14" rx="1.5" className="mi-pad" strokeWidth="1.5" /><circle cx="47" cy="27" r="3" className="mi-pad" strokeWidth="1.5" /><circle cx="47" cy="35" r="3" className="mi-pad" strokeWidth="1.5" /><path d="M32 38 26 60M54 38l2 22M32 44h22" />
    </>
  ),
  'landmine': (
    <>
      <path d="M4 60h56" /><rect x="4" y="53" width="9" height="7" rx="1" className="mi-pad" strokeWidth="1.5" /><path d="M11 54 48 20" strokeWidth="2.5" /><circle cx="49" cy="19" r="7" className="mi-plate" stroke="none" /><circle cx="49" cy="19" r="1.5" />
    </>
  ),
  'trap-bar': (
    <>
      <polygon points="20,20 44,20 54,32 44,44 20,44 10,32" strokeWidth="2.5" /><path d="M25 26v12M39 26v12" strokeWidth="2.5" /><path d="M10 32H4M54 32h6" /><g className="mi-plate" stroke="none"><rect x="1" y="24" width="4" height="16" rx="1" /><rect x="59" y="24" width="4" height="16" rx="1" /></g>
    </>
  ),
  'medicine-ball': (
    <>
      <circle cx="32" cy="32" r="19" className="mi-plate" /><path d="M14 26c10 6 26 6 36 0M14 40c10-6 26-6 36 0" strokeWidth="1.5" /><path d="M18 58h28" />
    </>
  ),
  'stair-climber': (
    <>
      <path d="M4 60h56" /><path d="M8 56h12v-8h10v-8h10v-8h10" className="mi-pad" strokeWidth="1.5" /><path d="M50 32v28M8 56v4" /><path d="M14 56 20 20h18" /><rect x="34" y="10" width="13" height="7" rx="2" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'elliptical': (
    <>
      <path d="M4 60h56" /><path d="M8 56h40M8 56v4M48 56v4" /><circle cx="12" cy="48" r="6" className="mi-plate" /><circle cx="12" cy="48" r="1.5" /><path d="M44 56 46 16" /><rect x="41" y="8" width="13" height="7" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M45 32 36 18" strokeWidth="2.5" /><path d="M14 46l26-6" /><rect x="22" y="39" width="11" height="4" rx="2" className="mi-pad" strokeWidth="1.5" />
    </>
  ),
  'seated-leg-curl': (
    <>
      <path d="M6 60h52" /><rect x="44" y="12" width="12" height="48" rx="2" /><g className="mi-plate" stroke="none"><rect x="46.5" y="36.0" width="7" height="3" rx="1" /><rect x="46.5" y="40.5" width="7" height="3" rx="1" /><rect x="46.5" y="45.0" width="7" height="3" rx="1" /><rect x="46.5" y="49.5" width="7" height="3" rx="1" /><rect x="46.5" y="54.0" width="7" height="3" rx="1" /></g><path d="M50 15v19" strokeWidth="1.2" /><rect x="8" y="14" width="7" height="25" rx="3" className="mi-pad" strokeWidth="1.5" /><rect x="8" y="40" width="23" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><path d="M18 45v15" /><rect x="20" y="32" width="12" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M26 32v-5h6" strokeWidth="1.5" /><circle cx="34" cy="42.5" r="2" /><path d="M34 44.5 32 52" /><circle cx="31.5" cy="55.5" r="3.5" className="mi-pad" strokeWidth="1.5" /><path d="M36 41 44 30" strokeWidth="1.2" />
    </>
  ),
  'treadmill': (
    <>
      <path d="M4 60h56" /><rect x="6" y="46" width="44" height="6" rx="3" className="mi-pad" strokeWidth="1.5" /><circle cx="10" cy="49" r="1.6" /><circle cx="46" cy="49" r="1.6" /><path d="M10 52v8M46 52v8" /><path d="M46 46 52 16" /><rect x="45" y="8" width="15" height="8" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M50 30H38" strokeWidth="2.5" />
    </>
  ),
  'bike': (
    <>
      <path d="M6 60h52" /><rect x="14" y="16" width="14" height="4" rx="2" className="mi-pad" strokeWidth="1.5" /><path d="M22 20l4 26" /><path d="M38 12h8M40 12l6 34" /><circle cx="46" cy="46" r="8" className="mi-plate" strokeWidth="2" /><circle cx="46" cy="46" r="1.6" /><circle cx="28" cy="46" r="3" /><path d="M28 46l4 6M26 46h12" /><path d="M26 46 18 60M46 54l4 6" />
    </>
  ),
  'rowing-machine': (
    <>
      <path d="M4 60h56" /><path d="M6 50h40" strokeWidth="2.5" /><circle cx="50" cy="40" r="9" className="mi-plate" strokeWidth="2" /><circle cx="50" cy="40" r="1.6" /><rect x="14" y="44" width="12" height="5" rx="2.5" className="mi-pad" strokeWidth="1.5" /><polygon points="36,40 40,38 42,48 38,49" className="mi-pad" strokeWidth="1.5" /><path d="M28 34h6" strokeWidth="2.5" /><path d="M34 34l8 4" strokeWidth="1.2" /><path d="M8 50v10M52 49v11" />
    </>
  ),
};

interface MachineIconProps extends Omit<SVGProps<SVGSVGElement>, 'id'> {
  id: MachineIconId;
  size?: number;
  /** Accessible name. Leave empty when the icon sits next to its exercise name (decorative). */
  title?: string;
}

export function MachineIcon({ id, size = 40, title, className, ...rest }: MachineIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={size < 50 ? 2.4 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? `machine-icon ${className}` : 'machine-icon'}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      {...rest}
    >
      {PATHS[id]}
    </svg>
  );
}
