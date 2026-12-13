'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { labLines } from '@/lib/engineering-reference'
import { InquiryCaptchaField } from './inquiry-captcha-field'
import { useQuote } from './quote-context'

type Status = 'idle' | 'submitting' | 'error' | 'success'

const fieldClass =
  'mt-2 w-full border border-input bg-background px-3 py-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30'

export function RfqForm({ phone = '+86 13858416778' }: { phone?: string }) {
  const router = useRouter()
  const { items, specDraft, setSpecDraft, clear } = useQuote()
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [spec, setSpec] = useState('')
  const [captchaRefresh, setCaptchaRefresh] = useState(0)

  useEffect(() => {
    if (specDraft) setSpec(specDraft)
  }, [specDraft])

  const reset = () => {
    setStatus('idle')
    setMessage('')
    setSpec('')
    setSpecDraft('')
    setCaptchaRefresh((n) => n + 1)
    clear()
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const captchaAnswer = String(form.get('captchaAnswer') ?? '').trim()
    const captchaToken = String(form.get('captchaToken') ?? '').trim()
    const captchaScope = String(form.get('captchaScope') ?? '').trim()

    if (captchaAnswer.length !== 4 || !captchaToken || !captchaScope) {
      setStatus('error')
      setMessage('Enter the 4-character verification code.')
      return
    }

    const payload = {
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      company: String(form.get('company') ?? '').trim(),
      country: String(form.get('country') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim(),
      interest: String(form.get('interest') ?? labLines[0].name).trim(),
      volume: String(form.get('volume') ?? '').trim(),
      quoteItems: items.map((i) => i.name),
      message: spec.trim(),
      captchaAnswer,
      captchaToken,
      captchaScope,
    }

    setStatus('submitting')
    setMessage('')
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setStatus('error')
        setMessage(data.error || `Unable to record your inquiry. Please call ${phone}.`)
        setCaptchaRefresh((n) => n + 1)
        return
      }
      setStatus('success')
      clear()
      setSpecDraft('')
      router.push('/thank-you')
    } catch {
      setStatus('error')
      setMessage(`We could not send your inquiry. Please try again or call ${phone}.`)
      setCaptchaRefresh((n) => n + 1)
    }
  }

  if (status === 'success') {
    return (
      <div role="status" className="border border-border p-8">
        <CheckCircle2 className="size-8 text-primary" aria-hidden />
        <h3 className="mt-4 text-xl font-semibold">Inquiry received</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Our engineers will review your drawing or sample and reply with a quotation.</p>
        <button type="button" onClick={reset} className="mt-6 border border-border px-4 py-2.5 text-sm font-semibold hover:border-primary hover:text-primary">
          Send another inquiry
        </button>
      </div>
    )
  }

  const busy = status === 'submitting'

  return (
    <form onSubmit={onSubmit} aria-busy={busy} className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-medium">
        Name *
        <input name="name" required minLength={2} autoComplete="name" className={fieldClass} />
      </label>
      <label className="text-sm font-medium">
        Business Email *
        <input name="email" type="email" required autoComplete="email" className={fieldClass} />
      </label>
      <label className="text-sm font-medium">
        Company
        <input name="company" autoComplete="organization" className={fieldClass} />
      </label>
      <label className="text-sm font-medium">
        Phone / WhatsApp
        <input name="phone" autoComplete="tel" className={fieldClass} />
      </label>
      <label className="text-sm font-medium">
        Country / Region
        <input name="country" autoComplete="country-name" className={fieldClass} />
      </label>
      <label className="text-sm font-medium">
        Estimated Volume
        <input name="volume" placeholder="e.g. 2,000 pcs / batch" className={fieldClass} />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Application line / Interest *
        <select name="interest" required className={fieldClass} defaultValue={labLines[0].name}>
          {labLines.map((l) => (
            <option key={l.id}>{l.name}</option>
          ))}
          <option>Feeder Stand & Woodworking Parts</option>
          <option>Textile Mechanical Parts & Castings</option>
          <option>Precision Steel Tubes & Aluminum CNC</option>
          <option>Custom Hardware & Copper Fittings</option>
        </select>
      </label>
      {items.length > 0 && (
        <div className="sm:col-span-2">
          <p className="text-sm font-medium">From your quote list</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {items.map((i) => (
              <li key={i.slug}>{i.name}</li>
            ))}
          </ul>
        </div>
      )}
      <label className="text-sm font-medium sm:col-span-2">
        Part specification *
        <textarea
          name="spec"
          rows={5}
          required
          minLength={2}
          value={spec}
          onChange={(e) => setSpec(e.target.value)}
          placeholder="Material, quantity, surface treatment, target delivery. Mention whether you will share drawings or a sample."
          className={fieldClass}
        />
      </label>

      <div className="sm:col-span-2">
        <InquiryCaptchaField refreshKey={captchaRefresh} />
      </div>

      {status === 'error' && (
        <p role="alert" className="flex items-start gap-2 text-sm text-destructive sm:col-span-2">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-ink disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {busy ? 'Sending' : 'Submit RFQ'}
        </button>
        <button type="button" onClick={reset} disabled={busy} className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Reset form
        </button>
      </div>
    </form>
  )
}
