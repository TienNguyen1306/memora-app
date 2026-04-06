import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Deck } from '@/types'
import { BookOpen, Brain, Trash2 } from 'lucide-react'

interface DeckCardProps {
  deck: Deck
  onDelete: (id: string) => void
}

export function DeckCard({ deck, onDelete }: DeckCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow group">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg line-clamp-2">{deck.title}</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 transition-opacity"
            onClick={() => onDelete(deck.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        {deck.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{deck.description}</p>
        )}
      </CardHeader>
      <CardContent className="pb-3">
        <div className="flex gap-2">
          <Badge variant="secondary">{deck.card_count} thẻ</Badge>
          {deck.due_count > 0 && (
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">
              {deck.due_count} cần ôn
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="gap-2 pt-0">
        <Link href={`/decks/${deck.id}/study`} className="flex-1">
          <Button className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700" size="sm">
            <Brain className="h-4 w-4" />
            Học
          </Button>
        </Link>
        <Link href={`/decks/${deck.id}`} className="flex-1">
          <Button variant="outline" className="w-full gap-2" size="sm">
            <BookOpen className="h-4 w-4" />
            Xem thẻ
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
