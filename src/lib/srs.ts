import { CardRating } from '@/types'

export interface SRSResult {
  interval: number
  ease_factor: number
  repetitions: number
  next_review: Date
}

/**
 * SM-2 Spaced Repetition Algorithm
 * rating: 0-2 = fail, 3-5 = pass
 */
export function calculateNextReview(
  rating: CardRating,
  currentInterval: number,
  currentEaseFactor: number,
  currentRepetitions: number
): SRSResult {
  let interval: number
  let easeFactor = currentEaseFactor
  let repetitions = currentRepetitions

  if (rating < 3) {
    // Failed — reset to beginning
    interval = 1
    repetitions = 0
  } else {
    // Passed — calculate next interval
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(currentInterval * currentEaseFactor)
    }
    repetitions += 1
  }

  // Update ease factor (min 1.3 to avoid intervals shrinking forever)
  easeFactor = Math.max(
    1.3,
    currentEaseFactor + 0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02)
  )

  const next_review = new Date()
  next_review.setDate(next_review.getDate() + interval)
  next_review.setHours(0, 0, 0, 0)

  return { interval, ease_factor: easeFactor, repetitions, next_review }
}

/**
 * Map simple 3-button UI to SM-2 rating
 * 'again' = 1, 'good' = 3, 'easy' = 5
 */
export type SimpleRating = 'again' | 'good' | 'easy'

export function simpleRatingToSM2(rating: SimpleRating): CardRating {
  const map: Record<SimpleRating, CardRating> = {
    again: 1,
    good: 3,
    easy: 5,
  }
  return map[rating]
}

/** Cards due today or earlier */
export function isDue(card: { next_review: string }): boolean {
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  return new Date(card.next_review) <= today
}
