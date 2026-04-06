export type CardRating = 0 | 1 | 2 | 3 | 4 | 5

export interface Deck {
  id: string
  user_id: string
  title: string
  description: string | null
  card_count: number
  due_count: number
  created_at: string
  updated_at: string
}

export interface Card {
  id: string
  deck_id: string
  user_id: string
  front: string
  back: string
  // SRS fields
  interval: number       // days until next review
  ease_factor: number    // difficulty multiplier (default 2.5)
  repetitions: number    // how many times reviewed
  next_review: string    // ISO date
  created_at: string
  updated_at: string
}

export interface ReviewResult {
  card_id: string
  rating: CardRating
  next_review: string
  interval: number
  ease_factor: number
  repetitions: number
}

export interface StudySession {
  deck_id: string
  cards_reviewed: number
  cards_due: Card[]
  current_index: number
  results: ReviewResult[]
}

export interface AIGenerateRequest {
  text: string
  count?: number
  language?: 'vi' | 'en'
}

export interface AIGenerateResponse {
  cards: Array<{ front: string; back: string }>
}
