import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { text, count = 10, language = 'vi' } = await req.json()

  if (!text || text.trim().length < 20) {
    return NextResponse.json({ error: 'Text quá ngắn' }, { status: 400 })
  }

  const langInstruction = language === 'vi'
    ? 'Tạo flashcard bằng tiếng Việt. Front là câu hỏi/từ/khái niệm, back là đáp án/định nghĩa/giải thích.'
    : 'Create flashcards in English. Front is the question/term/concept, back is the answer/definition/explanation.'

  const message = await anthropic.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `${langInstruction}

Từ nội dung sau, hãy tạo đúng ${count} flashcard chất lượng cao. Trả về JSON array theo format:
[{"front": "...", "back": "..."}]

Chỉ trả về JSON array, không có text thêm.

Nội dung:
${text}`,
      },
    ],
  })

  try {
    const content = message.content[0]
    if (content.type !== 'text') throw new Error('Unexpected response type')

    const jsonMatch = content.text.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('No JSON array found')

    const cards = JSON.parse(jsonMatch[0])
    return NextResponse.json({ cards })
  } catch {
    return NextResponse.json({ error: 'Không thể parse response từ AI' }, { status: 500 })
  }
}
