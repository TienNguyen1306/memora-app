'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/types'
import { SimpleRating } from '@/lib/srs'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

interface FlashcardProps {
  card: Card
  current: number
  total: number
  onRate: (rating: SimpleRating) => void
}

export function Flashcard({ card, current, total, onRate }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false)

  function handleFlip() {
    setFlipped(f => !f)
  }

  function handleRate(rating: SimpleRating) {
    setFlipped(false)
    setTimeout(() => onRate(rating), 150)
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto">
      {/* Progress */}
      <div className="w-full space-y-1">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Thẻ {current} / {total}</span>
          <span>{Math.round((current / total) * 100)}%</span>
        </div>
        <Progress value={(current / total) * 100} className="h-2" />
      </div>

      {/* Flip Card */}
      <div
        className="w-full cursor-pointer select-none"
        style={{ perspective: '1000px' }}
        onClick={handleFlip}
      >
        <motion.div
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 150, damping: 20 }}
          className="relative w-full"
          key={card.id}
        >
          {/* Front */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="bg-white rounded-2xl shadow-lg border p-10 min-h-[240px] flex flex-col items-center justify-center text-center"
          >
            <p className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-4">Câu hỏi</p>
            <p className="text-2xl font-semibold leading-relaxed">{card.front}</p>
            <p className="mt-6 text-sm text-muted-foreground">Nhấn để xem đáp án</p>
          </div>

          {/* Back */}
          <div
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="absolute inset-0 bg-indigo-50 rounded-2xl shadow-lg border border-indigo-100 p-10 flex flex-col items-center justify-center text-center"
          >
            <p className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-4">Đáp án</p>
            <p className="text-2xl font-semibold leading-relaxed text-indigo-900">{card.back}</p>
          </div>
        </motion.div>
      </div>

      {/* Rating buttons — only show when flipped */}
      <motion.div
        className="flex gap-3 w-full"
        animate={{ opacity: flipped ? 1 : 0, y: flipped ? 0 : 10 }}
        transition={{ duration: 0.2 }}
      >
        <Button
          variant="outline"
          className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
          onClick={() => handleRate('again')}
          disabled={!flipped}
        >
          😅 Chưa nhớ
        </Button>
        <Button
          variant="outline"
          className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
          onClick={() => handleRate('good')}
          disabled={!flipped}
        >
          👍 Nhớ rồi
        </Button>
        <Button
          variant="outline"
          className="flex-1 border-green-200 text-green-600 hover:bg-green-50"
          onClick={() => handleRate('easy')}
          disabled={!flipped}
        >
          🔥 Dễ quá
        </Button>
      </motion.div>
    </div>
  )
}
