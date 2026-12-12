// First-seconds guidance lines shown over the entrance gate.
export const INTRO_LINES = [
  'Skate to the red flag.',
  'Cracks chase 11 tiles behind you.',
  'Wrong turns bring them closer.',
];
export const introLineAt = (seconds) => INTRO_LINES[Math.min(2, Math.floor(seconds / 4))];
