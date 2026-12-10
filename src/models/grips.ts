/** Every cable attachment that has its own icon. "none" = straight on the cable. */
export const GRIP_ICONS = [
  { id: 'straight-bar', name: 'Straight bar' },
  { id: 'lat-bar', name: 'Lat bar' },
  { id: 'ez-bar', name: 'EZ bar' },
  { id: 'v-bar', name: 'V-bar' },
  { id: 'triangle-handle', name: 'Triangle handle' },
  { id: 'rope', name: 'Rope' },
  { id: 'd-handle', name: 'D-handle' },
  { id: 'ankle-strap', name: 'Ankle strap' },
  { id: 'mag-wide-neutral', name: 'MAG wide neutral' },
  { id: 'mag-medium-neutral', name: 'MAG medium neutral' },
  { id: 'mag-close-neutral', name: 'MAG close neutral' },
  { id: 'mag-overhand', name: 'MAG overhand' },
  { id: 'multi-grip-lat-bar', name: 'Multi-grip lat bar' },
  { id: 'pro-lat-bar', name: 'Pro-style lat bar' },
  { id: 'revolving-straight-bar', name: 'Revolving straight bar' },
  { id: 'twin-ropes', name: 'Twin ropes' },
  { id: 'stirrup-handle', name: 'Stirrup handle' },
  { id: 'none', name: 'No attachment' },
] as const;

export type GripIconId = (typeof GRIP_ICONS)[number]['id'];
export const GRIP_ICON_IDS: readonly GripIconId[] = GRIP_ICONS.map((icon) => icon.id);

/** A way to hold the cable. Two grips can use the same attachment: a lat bar can be held over- or underhand. */
export interface Grip {
  id: string;
  name: string;
  iconId: GripIconId;
}

/** For an exercise that had no grips until the first one was added to it. */
export const STANDARD_GRIP_ID = 'standard';

/** The master list: one grip per attachment, then the special ways to hold them. */
export const BUILT_IN_GRIPS: readonly Grip[] = [
  ...GRIP_ICONS.map((icon): Grip => ({ id: icon.id, name: icon.name, iconId: icon.id })),
  { id: 'wide-overhand', name: 'Wide overhand', iconId: 'lat-bar' },
  { id: 'close-overhand', name: 'Close overhand', iconId: 'straight-bar' },
  { id: 'underhand', name: 'Underhand', iconId: 'straight-bar' },
  { id: 'wide-underhand', name: 'Wide underhand', iconId: 'lat-bar' },
  { id: 'close-neutral', name: 'Close neutral (V-bar)', iconId: 'v-bar' },
  { id: 'wide-neutral', name: 'Wide neutral (MAG)', iconId: 'mag-wide-neutral' },
  { id: 'single-arm', name: 'Single arm (D-handle)', iconId: 'd-handle' },
  { id: 'single-arm-reverse', name: 'Single-arm reverse', iconId: 'd-handle' },
  { id: 'two-d-handles', name: 'Two D-handles', iconId: 'd-handle' },
  { id: STANDARD_GRIP_ID, name: 'Standard', iconId: 'none' },
];

/** The grips of the built-in exercises. The first one is the default. */
export const EXERCISE_GRIPS: Readonly<Record<string, readonly string[]>> = {
  'seed-lat-pulldown': [
    'wide-overhand',
    'close-overhand',
    'underhand',
    'close-neutral',
    'wide-neutral',
    'single-arm',
    'rope',
    'wide-underhand',
  ],
  'seed-close-grip-pulldown': ['close-neutral'],
  'seed-seated-cable-row': ['close-neutral', 'wide-neutral', 'wide-overhand', 'underhand', 'single-arm', 'rope'],
  'seed-tricep-pushdown': ['straight-bar', 'v-bar', 'rope', 'single-arm-reverse'],
  'seed-overhead-cable-extension': ['rope', 'straight-bar'],
  'seed-cable-curl': ['straight-bar', 'ez-bar', 'rope', 'd-handle'],
  'seed-face-pull': ['rope'],
  'seed-cable-lateral-raise': ['d-handle', 'none'],
  'seed-cable-rear-delt-fly': ['d-handle', 'none'],
  'seed-cable-crossover': ['two-d-handles'],
  'seed-straight-arm-pulldown': ['straight-bar', 'rope'],
  'seed-cable-kickback': ['ankle-strap'],
  'seed-cable-crunch': ['rope'],
  'seed-woodchopper': ['d-handle'],
  'seed-cable-upright-row': ['straight-bar', 'ez-bar', 'rope'],
  'seed-cable-shrug': ['straight-bar', 'two-d-handles'],
  'seed-cable-pull-through': ['rope'],
  'seed-cable-rdl': ['straight-bar', 'rope'],
  'seed-pallof-press': ['d-handle'],
  'seed-cable-hip-abduction': ['ankle-strap'],
  'seed-cable-hip-adduction': ['ankle-strap'],
};
