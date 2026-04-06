'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { DeckCard } from '@/components/deck/deck-card'
import { CreateDeckDialog } from '@/components/deck/create-deck-dialog'
import { Deck } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'
import { BookOpen } from 'lucide-react'

export default function DecksPage() {
  const [decks, setDecks] = useState<Deck[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchDecks = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: decksData } = await supabase
      .from('decks')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (!decksData) return

    // For each deck, count due cards
    const decksWithDue = await Promise.all(
      decksData.map(async (deck) => {
        const today = new Date().toISOString()
        const { count } = await supabase
          .from('cards')
          .select('*', { count: 'exact', head: true })
          .eq('deck_id', deck.id)
          .lte('next_review', today)

        return { ...deck, due_count: count || 0 }
      })
    )

    setDecks(decksWithDue)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchDecks()
  }, [fetchDecks])

  async function handleCreateDeck(title: string, description: string) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('decks')
      .insert({ title, description, user_id: user.id, card_count: 0 })
      .select()
      .single()

    if (data) {
      setDecks(prev => [{ ...data, due_count: 0 }, ...prev])
    }
  }

  async function handleDeleteDeck(id: string) {
    if (!confirm('Xoá bộ thẻ này? Tất cả thẻ bên trong cũng sẽ bị xoá.')) return
    await supabase.from('cards').delete().eq('deck_id', id)
    await supabase.from('decks').delete().eq('id', id)
    setDecks(prev => prev.filter(d => d.id !== id))
  }

  const totalDue = decks.reduce((sum, d) => sum + d.due_count, 0)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Bộ thẻ của tôi</h1>
          {totalDue > 0 && (
            <p className="text-orange-600 mt-1 font-medium">
              🔥 Bạn có {totalDue} thẻ cần ôn hôm nay!
            </p>
          )}
        </div>
        <CreateDeckDialog onCreate={handleCreateDeck} />
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : decks.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-xl font-medium">Chưa có bộ thẻ nào</p>
          <p className="mt-1">Tạo bộ thẻ đầu tiên để bắt đầu học!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {decks.map(deck => (
            <DeckCard key={deck.id} deck={deck} onDelete={handleDeleteDeck} />
          ))}
        </div>
      )}
    </div>
  )
}
