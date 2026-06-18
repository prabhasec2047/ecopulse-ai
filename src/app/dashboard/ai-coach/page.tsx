'use client'

import { useEffect, useRef, useState } from 'react'
import { useStore } from '@/store/useStore'
import { loadCoachHistory, saveCoachMessage, CoachMessage } from '@/lib/coach-history'
import { MessageCircle, Send, Loader2, Sparkles, Leaf } from 'lucide-react'

type DisplayMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const QUICK_PROMPTS = [
  'How can I reduce my footprint?',
  'Give me a 30-day eco plan.',
  'What changes save the most carbon?',
  'Suggest 3 easy swaps for this week.',
]

// Matches the API route's Zod schema (messages: max 20, content: max 1000 chars)
const MAX_MESSAGES_SENT = 20
const MAX_MESSAGE_LENGTH = 1000

const card: React.CSSProperties = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--card-border)',
  borderRadius: '20px',
}

export default function AICoachPage() {
  const { user } = useStore()
  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [input, setInput] = useState('')
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user?.uid) return
    loadCoachHistory(user.uid)
      .then(history => {
        setMessages(
          history.map(m => ({ id: m.id, role: m.role, content: m.content }))
        )
      })
      .catch(() => setError('Could not load your chat history.'))
      .finally(() => setLoadingHistory(false))
  }, [user?.uid])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending])

  async function sendMessage(text: string) {
    const trimmed = text.trim().slice(0, MAX_MESSAGE_LENGTH)
    if (!trimmed || sending || !user?.uid) return

    setError('')
    setInput('')

    const userMsg: DisplayMessage = {
      id: `local-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setSending(true)

    try {
      await saveCoachMessage(user.uid, 'user', trimmed)

      // API route caps history at 20 messages — send only the most recent
      const payload = nextMessages.slice(-MAX_MESSAGES_SENT).map(m => ({
        role: m.role,
        content: m.content,
      }))

      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payload }),
      })

      if (!res.ok) throw new Error('Request failed')

      const data = await res.json()
      const reply: string = data.reply

      setMessages(prev => [
        ...prev,
        { id: `local-${Date.now()}-reply`, role: 'assistant', content: reply },
      ])
      await saveCoachMessage(user.uid, 'assistant', reply)
    } catch {
      setError('Your AI Coach is unavailable right now. Please try again.')
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div
      style={{
        maxWidth: '820px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 112px)',
        gap: '16px',
      }}
    >
      {/* Header */}
      <div>
        <h1
          style={{
            fontSize: '22px',
            fontWeight: 700,
            color: 'var(--text)',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              backgroundColor: 'rgba(34,197,94,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <MessageCircle size={17} color="#22c55e" />
          </span>
          AI Sustainability Coach
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
          Personalized advice, eco-friendly alternatives, and weekly goals — powered by Gemini.
        </p>
      </div>

      {/* Chat window */}
      <div
        style={{
          ...card,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        <div
          ref={scrollRef}
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {loadingHistory ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                fontSize: '13px',
                gap: '8px',
              }}
            >
              <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
              Loading your conversation…
            </div>
          ) : messages.length === 0 ? (
            <EmptyState />
          ) : (
            messages.map(m => <MessageBubble key={m.id} role={m.role} content={m.content} />)
          )}

          {sending && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Avatar role="assistant" />
              <div
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '14px',
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--text-muted)',
                  fontSize: '13px',
                }}
              >
                <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                Thinking…
              </div>
            </div>
          )}
        </div>

        {/* Quick prompts */}
        {messages.length === 0 && !loadingHistory && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              padding: '0 24px 16px',
            }}
          >
            {QUICK_PROMPTS.map(p => (
              <button
                key={p}
                onClick={() => sendMessage(p)}
                disabled={sending}
                style={{
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: 'var(--text)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '999px',
                  padding: '7px 14px',
                  cursor: sending ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(34,197,94,0.4)'
                  e.currentTarget.style.backgroundColor = 'rgba(34,197,94,0.08)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--card-border)'
                  e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'
                }}
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            style={{
              margin: '0 24px 12px',
              padding: '10px 14px',
              fontSize: '13px',
              color: 'var(--error)',
              backgroundColor: 'var(--error-bg)',
              border: '1px solid var(--error)',
              borderRadius: '10px',
            }}
          >
            {error}
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            gap: '10px',
            padding: '16px',
            borderTop: '1px solid var(--card-border)',
            flexShrink: 0,
          }}
        >
          <input
            value={input}
            onChange={e => setInput(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
            placeholder="Ask your AI Coach anything about reducing your footprint…"
            disabled={sending || loadingHistory}
            aria-label="Message"
            maxLength={MAX_MESSAGE_LENGTH}
            style={{
              flex: 1,
              border: '1px solid var(--input-border)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '14px',
              backgroundColor: 'var(--input-bg)',
              color: 'var(--input-text)',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={sending || loadingHistory || !input.trim()}
            aria-label="Send message"
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: '#16a34a',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: sending || !input.trim() ? 'not-allowed' : 'pointer',
              opacity: sending || !input.trim() ? 0.6 : 1,
              flexShrink: 0,
              transition: 'background-color 0.15s',
            }}
          >
            <Send size={17} />
          </button>
        </form>
      </div>

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

function EmptyState() {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '60px',
          height: '60px',
          borderRadius: '18px',
          background: 'rgba(34,197,94,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
        }}
      >
        <Sparkles size={26} color="#22c55e" />
      </div>
      <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)', marginBottom: '6px' }}>
        Ask me anything about sustainability
      </div>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '320px', lineHeight: 1.6, margin: 0 }}>
        I can suggest eco-friendly swaps, build you a weekly plan, or explain which habits cut the most carbon.
      </p>
    </div>
  )
}

function Avatar({ role }: { role: 'user' | 'assistant' }) {
  if (role === 'assistant') {
    return (
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          backgroundColor: 'rgba(34,197,94,0.15)',
          border: '1px solid rgba(34,197,94,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Leaf size={13} color="#22c55e" />
      </div>
    )
  }
  return (
    <div
      style={{
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--card-border)',
        flexShrink: 0,
      }}
    />
  )
}

function MessageBubble({ role, content }: { role: 'user' | 'assistant'; content: string }) {
  const isUser = role === 'user'
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        alignItems: 'flex-start',
        gap: '10px',
      }}
    >
      <Avatar role={role} />
      <div
        style={{
          maxWidth: '78%',
          backgroundColor: isUser ? '#16a34a' : 'var(--bg-secondary)',
          color: isUser ? '#fff' : 'var(--text)',
          border: isUser ? 'none' : '1px solid var(--card-border)',
          borderRadius: '14px',
          padding: '10px 14px',
          fontSize: '14px',
          lineHeight: 1.55,
          whiteSpace: 'pre-wrap',
        }}
      >
        {content}
      </div>
    </div>
  )
}