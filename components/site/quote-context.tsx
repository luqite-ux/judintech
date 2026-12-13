'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

export type QuoteItem = { slug: string; name: string }

type QuoteContextValue = {
  items: QuoteItem[]
  addItem: (item: QuoteItem) => void
  removeItem: (slug: string) => void
  clear: () => void
  quoteOpen: boolean
  setQuoteOpen: (open: boolean) => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  specDraft: string
  setSpecDraft: (value: string) => void
}

const QuoteContext = createContext<QuoteContextValue | null>(null)

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([])
  const [quoteOpen, setQuoteOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [specDraft, setSpecDraft] = useState('')

  const addItem = useCallback((item: QuoteItem) => {
    setItems((prev) => (prev.some((p) => p.slug === item.slug) ? prev : [...prev, item]))
    setQuoteOpen(true)
  }, [])
  const removeItem = useCallback((slug: string) => setItems((prev) => prev.filter((p) => p.slug !== slug)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({ items, addItem, removeItem, clear, quoteOpen, setQuoteOpen, searchOpen, setSearchOpen, specDraft, setSpecDraft }),
    [items, addItem, removeItem, clear, quoteOpen, searchOpen, specDraft],
  )
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>
}

export function useQuote() {
  const ctx = useContext(QuoteContext)
  if (!ctx) throw new Error('useQuote must be used within QuoteProvider')
  return ctx
}
