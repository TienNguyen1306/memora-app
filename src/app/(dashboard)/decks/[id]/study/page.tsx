'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Flashcard } from '@/components/flashcard/flashcard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { SimpleRating, simpleRatingToSM2, calculateNextReview, isDue } from '@/lib/srs'
import { Card as CardType } from '@/types'
import { ArrowLeft, PartyPopper } from 'lucide-react'
import Link from 'next/link'

export default function StudyPage() {
  const { id: deckId } = useParams<{ id: string }>()
  const router = useRouter()
  const [cards, setCards] = useState<CardType[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ again: 0, good: 0, easy: 0 })
  const supabase = createClient()

  useEffect(() => {
    async function fetchDueCards() {
      const { data } = await supabase
        .from('cards')
        .select('*')
        .eq('deck_id', deckId)
        .order('next_review', { ascending: true })

      const due = (data || []).filter(isDue)
      setCards(due)
      setLoading(false)
    }
    fetchDueCards()
  }, [deckId, supabase])

  async function handleRate(simpleRating: SimpleRating) {
    const card = cards[currentIndex]
    const rating = simpleRatingToSM2(simpleRating)
    const result = calculateNextReview(rating, card.interval, card.ease_factor, card.repetitions)

    // Update stats
    setStats(s => ({ ...s, [simpleRating]: s[simpleRating as keyof typeof s] + 1 }))

    // Save to Supabase
    await supabase.from('cards').update({
      interval: result.interval,
      ease_factor: result.ease_factor,
      repetitions: result.repetitions,
      next_review: result.next_review.toISOString(),
    }).eq('id', card.id)

    if (currentIndex + 1 >= cards.length) {
      setDone(true)
    } else {
      setCurrentIndex(i => i + 1)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Đang tải thẻ...
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
        <PartyPopper className="h-16 w-16 text-indigo-400" />
        <h2 className="text-2xl font-bold">Tuyệt vời! 🎉</h2>
        <p className="text-muted-foreground">Không có thẻ nào cần ôn hôm nay.</p>
        <Link href={`/decks/${deckId}`}>
          <Button variant="outline">Xem tất cả thẻ</Button>
        </Link>
      </div>
    )
  }

  if (done) {
    const total = cards.length
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-12 text-center">
        <PartyPopper className="h-16 w-16 text-indigo-400" />
        <h2 className="text-3xl font-bold">Hoàn thành! 🎉</h2>
        <p className="text-muted-foreground">Bạn đã ôn xong {total} thẻ hôm nay</p>

        <Card className="w-full max-w-sm">
          <CardContent className="pt-6 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-red-500">{stats.again}</p>
              <p className="text-sm text-muted-foreground">Chưa nhớ</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-500">{stats.good}</p>
              <p className="text-sm text-muted-foreground">Nhớ rồi</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-500">{stats.easy}</p>
              <p className="text-sm text-muted-foreground">Dễ quá</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Link href="/decks">
            <Button variant="outline">Về trang chủ</Button>
          </Link>
          <Link href={`/decks/${deckId}`}>
            <Button className="bg-indigo-600 hover:bg-indigo-700">Xem bộ thẻ</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Link href={`/decks/${deckId}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Quay lại
      </Link>

      <Flashcard
        card={cards[currentIndex]}
        current={currentIndex + 1}
        total={cards.length}
        onRate={handleRate}
      />
    </div>
  )
}
