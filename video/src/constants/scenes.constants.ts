export const SCENES = [
  {
    photo: 'photos/nurse-elderly.jpg',
    focus: '38% 40%',
    pan: { fromX: -2, toX: 2, fromScale: 1.08, toScale: 1.18 },
    eyebrow: 'Cuidado cercano',
    title: 'Te atendemos',
    accent: 'como en familia.',
  },
  {
    photo: 'photos/pediatrics-high-five.jpg',
    focus: '50% 45%',
    pan: { fromX: 2, toX: -2, fromScale: 1.16, toScale: 1.06 },
    eyebrow: 'Pediatría',
    title: 'Los más pequeños,',
    accent: 'en buenas manos.',
  },
  {
    photo: 'photos/blood-pressure.jpg',
    focus: '28% 40%',
    pan: { fromX: -1.5, toX: 1.5, fromScale: 1.06, toScale: 1.16 },
    eyebrow: 'Especialistas',
    title: 'Médicos que escuchan',
    accent: 'y te explican.',
  },
  {
    photo: 'photos/family-consultation.jpg',
    focus: '45% 45%',
    pan: { fromX: 1.5, toX: -1.5, fromScale: 1.16, toScale: 1.07 },
    eyebrow: 'Todas las edades',
    title: 'Salud para',
    accent: 'toda tu familia.',
  },
  {
    photo: 'photos/front-desk.jpg',
    focus: '55% 40%',
    pan: { fromX: 0, toX: 0, fromScale: 1.04, toScale: 1.14 },
    eyebrow: 'Centro Médico Aurora',
    title: 'Te esperamos.',
    accent: 'Reserva tu hora en recepción.',
  },
] as const;

export const BRAND_LOGO = 'cm-aurora.svg';

export const BRAND_TAGLINE = 'Atención ambulatoria';
