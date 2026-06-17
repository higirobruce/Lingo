// SM-2 spaced repetition algorithm
export interface SRSCard {
  interval: number;    // days
  easeFactor: number;  // default 2.5
  repetitions: number;
}

export interface SRSResult {
  interval: number;
  easeFactor: number;
  repetitions: number;
  nextReview: Date;
}

// quality: 0=blackout, 1=wrong, 2=wrong but remembered, 3=correct hard, 4=correct, 5=easy
export function calculateNextReview(card: SRSCard, quality: number): SRSResult {
  let { interval, easeFactor, repetitions } = card;

  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return { interval, easeFactor, repetitions, nextReview };
}

export function isDueForReview(nextReview: Date): boolean {
  return new Date() >= nextReview;
}
