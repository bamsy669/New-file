import { useEffect, useRef, useState } from 'react'
import { Bot, LoaderCircle, MessageCircle, Send, X } from 'lucide-react'
import { useTranslation } from './i18n'

export default function AssistantChat({ isDark }) {
  const { language, t } = useTranslation()
  const copy = t.assistantChat
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [remaining, setRemaining] = useState(null)
  const [limit, setLimit] = useState(50)
  const [loadingQuota, setLoadingQuota] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    let active = true
    fetch('/api/assistant/usage', { credentials: 'same-origin' })
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || copy.connectionError)
        if (active) {
          setLimit(data.limit)
          setRemaining(data.remaining)
          setError('')
        }
      })
      .catch(() => {
        if (active) setError(copy.connectionError)
      })
      .finally(() => {
        if (active) setLoadingQuota(false)
      })
    return () => { active = false }
  }, [copy.connectionError])

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, sending, open])

  const submit = async event => {
    event.preventDefault()
    const text = question.trim()
    if (!text || sending || loadingQuota || remaining === 0) return

    const previousMessages = messages
    setMessages(current => [...current, { role: 'user', content: text }])
    setQuestion('')
    setError('')
    setSending(true)

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          history: previousMessages.slice(-10),
        }),
      })
      const data = await response.json()
      if (Number.isInteger(data.remaining)) setRemaining(data.remaining)
      if (Number.isInteger(data.limit)) setLimit(data.limit)
      if (!response.ok) throw new Error(data.error || copy.responseError)
      setMessages(current => [...current, { role: 'assistant', content: data.answer }])
    } catch (requestError) {
      setError(requestError.message || copy.responseError)
    } finally {
      setSending(false)
    }
  }

  const panel = isDark
    ? 'border-[#263043] bg-[#151b25] text-white'
    : 'border-neutral-300 bg-white text-ink'
  const mutedText = isDark ? 'text-[#aab5c8]' : 'text-neutral-500'
  const assistantBubble = isDark ? 'bg-[#10151f] text-neutral-100' : 'bg-neutral-100 text-neutral-800'

  return <div className="fixed bottom-5 right-4 z-[25] flex flex-col items-end gap-3 md:bottom-7 md:right-7">
    {open && <section aria-label={copy.title} className={`flex h-[min(620px,78vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden border shadow-2xl ${panel}`}>
      <header className="flex items-center justify-between border-b border-neutral-700/50 bg-[#151b25] px-4 py-3 text-white">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center bg-[#a9cf22] text-[#151b25]"><Bot className="h-5 w-5" /></span>
          <div>
            <h2 className="text-sm font-extrabold">{copy.title}</h2>
            <p className="mt-0.5 text-[10px] text-neutral-400">{copy.subtitle}</p>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label={copy.close} className="grid h-9 w-9 place-items-center text-neutral-300 hover:bg-white/10"><X className="h-5 w-5" /></button>
      </header>

      <div className={`flex items-center justify-between border-b px-4 py-2 text-[11px] ${isDark ? 'border-[#263043] bg-[#111]' : 'border-neutral-200 bg-neutral-50'}`}>
        <span className={mutedText}>{copy.remaining}</span>
        <strong className={remaining === 0 ? 'text-red-500' : 'text-[#8ead18]'}>
          {loadingQuota ? '…' : remaining === null ? `— / ${limit}` : `${remaining} / ${limit}`}
        </strong>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {!messages.length && <div className={`max-w-[90%] px-3 py-2.5 text-sm leading-6 ${assistantBubble}`}>{copy.greeting}</div>}
        {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`max-w-[90%] whitespace-pre-wrap px-3 py-2.5 text-sm leading-6 ${message.role === 'user' ? 'ml-auto bg-[#a9cf22] text-[#151b25]' : assistantBubble}`}>{message.content}</div>)}
        {sending && <div className={`flex w-fit items-center gap-2 px-3 py-2.5 text-xs ${assistantBubble}`}><LoaderCircle className="h-4 w-4 animate-spin" />{copy.typing}</div>}
        {error && <p role="alert" className="border-l-2 border-red-500 px-3 py-2 text-xs leading-5 text-red-500">{error}</p>}
        {remaining === 0 && <p className="border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs leading-5 text-red-500">{copy.limitReached}</p>}
      </div>

      <form onSubmit={submit} className={`border-t p-3 ${isDark ? 'border-[#263043]' : 'border-neutral-200'}`}>
        <div className="flex items-end gap-2">
          <textarea
            value={question}
            onChange={event => setQuestion(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }}
            disabled={loadingQuota || remaining === 0 || sending}
            maxLength={2000}
            rows={2}
            aria-label={copy.inputLabel}
            placeholder={remaining === 0 ? copy.limitReached : copy.placeholder}
            className={`max-h-28 min-h-11 flex-1 resize-y border px-3 py-2 text-sm outline-none focus:border-[#a9cf22] disabled:opacity-50 ${isDark ? 'border-neutral-700 bg-[#10151f] text-white placeholder:text-neutral-500' : 'border-neutral-300 bg-white text-ink placeholder:text-neutral-400'}`}
          />
          <button type="submit" disabled={!question.trim() || loadingQuota || remaining === 0 || sending} aria-label={copy.send} className="grid h-11 w-11 shrink-0 place-items-center bg-[#a9cf22] text-[#151b25] transition hover:bg-[#b1e424] disabled:cursor-not-allowed disabled:opacity-50"><Send className="h-4 w-4" /></button>
        </div>
      </form>
    </section>}

    <button type="button" onClick={() => setOpen(value => !value)} aria-label={open ? copy.close : copy.open} aria-expanded={open} className="flex h-14 items-center gap-2 rounded-full bg-[#a9cf22] px-5 text-sm font-extrabold text-[#151b25] shadow-xl transition hover:scale-[1.03] hover:bg-[#b1e424]">
      {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      <span>{open ? copy.close : copy.open}</span>
    </button>
  </div>
}
