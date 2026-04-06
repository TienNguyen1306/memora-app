'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Sparkles, Loader2 } from 'lucide-react'

interface GeneratedCard {
  front: string
  back: string
}

interface AIGenerateDialogProps {
  onGenerate: (cards: GeneratedCard[]) => Promise<void>
}

export function AIGenerateDialog({ onGenerate }: AIGenerateDialogProps) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [count, setCount] = useState(10)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    if (!text.trim() || text.trim().length < 20) {
      setError('Nhập ít nhất 20 ký tự để AI có thể tạo thẻ.')
      return
    }
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, count }),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Lỗi không xác định')

      await onGenerate(data.cards)
      setText('')
      setOpen(false)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50">
          <Sparkles className="h-4 w-4" />
          Tạo thẻ bằng AI
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            Tạo flashcard bằng AI
          </DialogTitle>
          <DialogDescription>
            Paste nội dung bất kỳ — AI sẽ tự động tạo flashcard cho bạn
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>
          )}
          <div className="space-y-2">
            <Label>Nội dung</Label>
            <Textarea
              placeholder="Paste văn bản, ghi chú, đoạn bài học... (tối thiểu 20 ký tự)"
              value={text}
              onChange={e => setText(e.target.value)}
              rows={8}
              className="resize-none font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground text-right">{text.length} ký tự</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="count">Số thẻ muốn tạo</Label>
            <Input
              id="count"
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={e => setCount(Number(e.target.value))}
              className="w-32"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
          <Button
            onClick={handleGenerate}
            disabled={loading || text.trim().length < 20}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" />Đang tạo...</>
            ) : (
              <><Sparkles className="h-4 w-4" />Tạo {count} thẻ</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
