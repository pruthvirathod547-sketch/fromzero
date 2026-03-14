export const DAILY_ROUTINE = [
  { id: 1, name: 'Hip Circles', duration: 30, unit: '10 each direction', bilateral: false },
  { id: 2, name: 'Deep Lunge Hold', duration: 60, unit: '60s each side', bilateral: true },
  { id: 3, name: 'Pigeon Pose', duration: 60, unit: '60s each side', bilateral: true },
  { id: 4, name: 'Pancake Stretch', duration: 90, unit: '90s', bilateral: false },
  { id: 5, name: 'Half-Split', duration: 90, unit: '90s each side', bilateral: true },
  { id: 6, name: 'Full Split Attempt', duration: 30, unit: '3x30s each side', bilateral: true, sets: 3, note: 'Max effort Mon/Wed/Fri only. Other days stay at 80-90% depth.' },
  { id: 7, name: 'Frog Stretch', duration: 60, unit: '60s', bilateral: false },
  { id: 8, name: 'PNF Hamstrings', duration: 30, unit: '3 rounds each leg', bilateral: true, sets: 3, note: '10s contract at 50%, then deepen 20s' },
  { id: 16, name: 'Active Pike Hold', duration: 30, unit: '30s', bilateral: false, note: 'Use hip flexors to pull chest toward knees, no hands' },
  { id: 17, name: 'Active Side Split Hold', duration: 20, unit: '20s', bilateral: false, note: 'Wide stance, lower under control to your limit' },
];

export const EXTENDED_ROUTINE = [
  { id: 9, name: 'Couch Stretch', duration: 90, unit: '90s each side', bilateral: true },
  { id: 10, name: 'Seated Forward Fold', duration: 90, unit: '90s', bilateral: false },
  { id: 11, name: 'Lizard Pose', duration: 60, unit: '60s each side', bilateral: true },
  { id: 12, name: 'Middle Split Slide', duration: 30, unit: '3x30s', bilateral: false, sets: 3 },
  { id: 13, name: 'Weighted Pancake', duration: 90, unit: '90s', bilateral: false, note: '5-10kg plate on chest (Phase 2+)' },
  { id: 14, name: 'Active Leg Raises', duration: 30, unit: '3x10 each', bilateral: true, sets: 3 },
  { id: 15, name: 'Wall Splits', duration: 150, unit: '2-3 min each', bilateral: true, note: 'lie on back, leg up wall' },
];

export const SPLIT_MILESTONES = [
  { week: 1, front: 8, middle: 10 },
  { week: 4, front: 7, middle: 9 },
  { week: 8, front: 6, middle: 8 },
  { week: 12, front: 5, middle: 6.5 },
  { week: 16, front: 4, middle: 5 },
  { week: 20, front: 3, middle: 4 },
  { week: 24, front: 2, middle: 3 },
];
