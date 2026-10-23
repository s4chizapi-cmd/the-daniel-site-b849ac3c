import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/unsubscribe')({
  head: () => ({ meta: [
    { title: "Email Preferences | The Daniel" },
    { name: "description", content: "Manage your The Daniel email subscription preferences." },
    { property: "og:title", content: "Email Preferences | The Daniel" },
    { property: "og:description", content: "Manage your The Daniel email subscription preferences." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: UnsubscribePage,
})

function UnsubscribePage() {
  const [state, setState] = useState<'loading' | 'valid' | 'already' | 'invalid' | 'done' | 'error'>('loading')
  const [token, setToken] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const t = params.get('token')
    setToken(t)
    if (!t) { setState('invalid'); return }
    fetch(`/email/unsubscribe?token=${encodeURIComponent(t)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.valid) setState('valid')
        else if (d.reason === 'already_unsubscribed') setState('already')
        else setState('invalid')
      })
      .catch(() => setState('error'))
  }, [])

  const confirm = async () => {
    if (!token) return
    setSubmitting(true)
    try {
      const r = await fetch('/email/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const d = await r.json()
      if (d.success) setState('done')
      else if (d.reason === 'already_unsubscribed') setState('already')
      else setState('error')
    } catch {
      setState('error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md w-full bg-card border rounded-2xl p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold">Email Preferences</h1>
        {state === 'loading' && <p className="text-muted-foreground">Loading…</p>}
        {state === 'valid' && (
          <>
            <p className="text-muted-foreground">Click below to unsubscribe from emails.</p>
            <button onClick={confirm} disabled={submitting} className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-semibold disabled:opacity-50">
              {submitting ? 'Unsubscribing…' : 'Confirm Unsubscribe'}
            </button>
          </>
        )}
        {state === 'done' && <p className="text-green-600">You've been unsubscribed.</p>}
        {state === 'already' && <p className="text-muted-foreground">You're already unsubscribed.</p>}
        {state === 'invalid' && <p className="text-destructive">Invalid or expired link.</p>}
        {state === 'error' && <p className="text-destructive">Something went wrong. Please try again.</p>}
      </div>
    </div>
  )
}
