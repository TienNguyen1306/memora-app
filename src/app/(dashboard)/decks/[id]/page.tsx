'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card as CardType, Deck } from '@/types'
import { AIGenerateDialog } from '@/components/flashcard/ai-generate-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ArrowLeft, Brain, Plus, Trash2, Pencil, Check, X } from 'lucide-react'
import Link from 'next/link'

export default function DeckDetailPage() {
  const { id: deckId } = useParams<{ id: string }>()
  const [deck, setDeck] = useState<Deck | null>(null)
  const [cards, setCards] = useState<CardType[]>([])
  const [loading, setLoading] = useState(true)
  const [addFront, setAddFront] = useState('')
  const [addBack, setAddBack] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editFront, setEditFront] = useState('')
  const [editBack, setEditBack] = useState('')
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const [{ data: deckData }, { data: cardsData }] = await Promise.all([
      supabase.from('decks').select('*').eq('id', deckId).single(),
      supabase.from('cards').select('*').eq('deck_id', deckId).order('created_at', { ascending: true }),
    ])
    setDeck(deckData)
    setCards(cardsData || [])
    setLoading(false)
  }, [deckId, supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function updateCardCount(newCount: number) {
    await supabase.from('decks').update({ card_count: newCount }).eq('id', deckId)
  }

  async function handleAddCard(e: React.FormEvent) {
    e.preventDefault()
    if (!addFront.trim() || !addBack.trim()) return

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const today = new Date().toISOString()
    const { data } = await supabase.from('cards').insert({
      deck_id: deckId,
      user_id: user.id,
      front: addFront.trim(),
      back: addBack.trim(),
      interval: 1,
      ease_factor: 2.5,
      repetitions: 0,
      next_review: today,
    }).select().single()

    if (data) {
      const newCards = [...cards, data]
      setCards(newCards)
      await updateCardCount(newCards.length)
      setAddFront('')
      setAddBack('')
    }
  }

  async function handleAIGenerate(generated: Array<{ front: string; back: string }>) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const today = new Date().toISOString()
    const inserts = generated.map(c => ({
      deck_id: deckId,
      user_id: user.id,
      front: c.front,
      back: c.back,
      interval: 1,
      ease_factor: 2.5,
      repetitions: 0,
      next_review: today,
    }))

    const { data } = await supabase.from('cards').insert(inserts).select()
    if (data) {
      const newCards = [...cards, ...data]
      setCards(newCards)
      await updateCardCount(newCards.length)
    }
  }

  async function handleDeleteCard(id: string) {
    await supabase.from('cards').delete().eq('id', id)
    const newCards = cards.filter(c => c.id !== id)
    setCards(newCards)
    await updateCardCount(newCards.length)
  }

  async function handleSaveEdit(id: string) {
    await supabase.from('cards').update({ front: editFront, back: editBack }).eq('id', id)
    setCards(prev => prev.map(c => c.id === id ? { ...c, front: editFront, back: editBack } : c))
    setEditingId(null)
  }

  if (loading) return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-32 w-full" />
    </div>
  )

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link href="/decks" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-2">
            <ArrowLeft className="h-4 w-4" />
            Bộ thẻ
          </Link>
          <h1 className="text-3xl font-bold">{deck?.title}</h1>
          {deck?.description && <p className="text-muted-foreground mt-1">{deck.description}</p>}
          <Badge variant="secondary" className="mt-2">{cards.length} thẻ</Badge>
        </div>
        <Link href={`/decks/${deckId}/study`}>
          <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
            <Brain className="h-4 w-4" />
            Học ngay
          </Button>
        </Link>
      </div>

      {/* Add card manually */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form onSubmit={handleAddCard} className="space-y-3">
            <p className="text-sm font-semibold">Thêm thẻ mới</p>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Mặt trước (câu hỏi, từ...)"
                value={addFront}
                onChange={e => setAddFront(e.target.value)}
              />
              <Input
                placeholder="Mặt sau (đáp án, định nghĩa...)"
                value={addBack}
                onChange={e => setAddBack(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="gap-2" disabled={!addFront.trim() || !addBack.trim()}>
                <Plus className="h-4 w-4" />
                Thêm thẻ
              </Button>
              <AIGenerateDialog onGenerate={handleAIGenerate} />
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Card list */}
      {cards.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>Chưa có thẻ nào. Thêm thủ công hoặc dùng AI để tạo!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {cards.map((card, idx) => (
            <Card key={card.id} className="group">
              <CardContent className="py-4">
                {editingId === card.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editFront}
                      onChange={e => setEditFront(e.target.value)}
                      rows={2}
                      className="text-sm"
                    />
                    <Textarea
                      value={editBack}
                      onChange={e => setEditBack(e.target.value)}
                      rows={2}
                      className="text-sm bg-indigo-50"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleSaveEdit(card.id)} className="gap-1">
                        <Check className="h-3 w-3" />Lưu
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingId(null)} className="gap-1">
                        <X className="h-3 w-3" />Huỷ
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-4 flex-1 min-w-0">
                      <span className="text-xs text-muted-foreground pt-0.5 w-6 shrink-0">{idx + 1}</span>
                      <div className="grid grid-cols-2 gap-4 flex-1">
                        <p className="text-sm font-medium">{card.front}</p>
                        <p className="text-sm text-indigo-700">{card.back}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => { setEditingId(card.id); setEditFront(card.front); setEditBack(card.back) }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDeleteCard(card.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
