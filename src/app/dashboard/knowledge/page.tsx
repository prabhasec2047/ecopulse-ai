'use client'

import { useState, useEffect } from 'react'
import {
  BookMarked, RefreshCw, Heart, ChevronLeft,
  ChevronRight, Lightbulb, Quote, Leaf, Search,
} from 'lucide-react'

// ─── Data ─────────────────────────────────────────────────────────────────────
const FLASH_CARDS = [
  { id: 1,  category: 'transport',  emoji: '🚗', title: 'Car emissions',        fact: 'A 10 km car trip in a petrol car emits about 2.3 kg of CO₂ — the same as leaving a 100W bulb on for 23 hours.' },
  { id: 2,  category: 'food',       emoji: '🥩', title: 'Beef footprint',        fact: 'Producing 1 kg of beef generates up to 60 kg of CO₂ equivalent — 20× more than producing 1 kg of lentils.' },
  { id: 3,  category: 'energy',     emoji: '💡', title: 'LED savings',           fact: 'Switching all your home bulbs to LED can cut your lighting electricity bill by up to 75% and last 25× longer.' },
  { id: 4,  category: 'shopping',   emoji: '👕', title: 'Fast fashion cost',     fact: 'The fashion industry produces 10% of global CO₂ emissions annually — more than aviation and shipping combined.' },
  { id: 5,  category: 'waste',      emoji: '♻️', title: 'Aluminium recycling',   fact: 'Recycling one aluminium can saves enough energy to power a TV for 3 hours and reduces emissions by 95%.' },
  { id: 6,  category: 'nature',     emoji: '🌳', title: 'Tree absorption',       fact: 'A single mature tree absorbs approximately 21 kg of CO₂ per year. A hectare of forest absorbs up to 6 tonnes.' },
  { id: 7,  category: 'food',       emoji: '🌱', title: 'Plant-based diet',      fact: 'Switching to a vegan diet can reduce your food-related carbon footprint by up to 73% — the single biggest lifestyle change.' },
  { id: 8,  category: 'transport',  emoji: '✈️', title: 'Flying impact',         fact: 'One transatlantic round-trip flight emits ~1.6 tonnes of CO₂ per passenger — more than 2 months of average driving.' },
  { id: 9,  category: 'waste',      emoji: '🗑️', title: 'Food waste crisis',     fact: 'If global food waste were a country, it would be the world\'s 3rd largest greenhouse gas emitter after the US and China.' },
  { id: 10, category: 'energy',     emoji: '☀️', title: 'Solar power',           fact: 'A typical residential solar panel system offsets 3–4 tonnes of CO₂ per year — equivalent to planting 100+ trees.' },
  { id: 11, category: 'transport',  emoji: '🚲', title: 'Cycling wins',          fact: 'Cycling instead of driving just once a day can reduce your transport emissions by 67% for that journey.' },
  { id: 12, category: 'shopping',   emoji: '🛍️', title: 'Single-use plastic',   fact: 'Only 9% of all plastic ever produced has been recycled. A reusable bag used 50+ times has a lower footprint than single-use.' },
  { id: 13, category: 'energy',     emoji: '🌊', title: 'Hot water energy',      fact: 'Heating water accounts for ~18% of home energy use. Reducing shower time by 2 minutes saves ~10 litres and 0.08 kg CO₂.' },
  { id: 14, category: 'food',       emoji: '🐟', title: 'Fish choice matters',   fact: 'Choosing small, oily fish like sardines over salmon reduces your meal\'s carbon footprint by up to 60%.' },
  { id: 15, category: 'nature',     emoji: '🌊', title: 'Ocean carbon sink',     fact: 'Oceans absorb about 30% of human CO₂ emissions. But rising CO₂ makes seawater more acidic, threatening marine life.' },
  { id: 16, category: 'waste',      emoji: '🌿', title: 'Composting impact',     fact: 'Composting food scraps diverts waste from landfill and prevents the release of methane, a gas 84× more potent than CO₂.' },
  { id: 17, category: 'transport',  emoji: '🚌', title: 'Public transport',      fact: 'Taking the bus instead of driving alone reduces per-passenger CO₂ by about 45%. A full train cuts it by up to 90%.' },
  { id: 18, category: 'energy',     emoji: '❄️', title: 'Standby power',        fact: 'Devices left on standby account for up to 10% of home electricity use. Unplugging saves money and reduces emissions.' },
  { id: 19, category: 'shopping',   emoji: '📱', title: 'Electronics footprint', fact: 'Manufacturing a new smartphone produces ~70 kg CO₂. Keeping your phone for one extra year is better than buying new.' },
  { id: 20, category: 'food',       emoji: '🥦', title: 'Local food',            fact: 'Food transport (food miles) accounts for about 6% of food\'s total footprint. Buying local cuts this significantly.' },
]

const QUOTES = [
  { text: 'The Earth is what we all have in common.',                                    author: 'Wendell Berry'           },
  { text: 'In every walk with nature, one receives far more than he seeks.',             author: 'John Muir'               },
  { text: 'The greatest threat to our planet is the belief that someone else will save it.', author: 'Robert Swan'        },
  { text: 'We do not inherit the earth from our ancestors; we borrow it from our children.', author: 'Native American Proverb' },
  { text: 'Act as if what you do makes a difference. It does.',                          author: 'William James'           },
  { text: 'The environment is where we all meet; where we all have a mutual interest.',  author: 'Lady Bird Johnson'       },
  { text: 'What we are doing to the forests of the world is but a mirror reflection of what we are doing to ourselves.', author: 'Mahatma Gandhi' },
  { text: 'The Earth does not belong to us, we belong to the Earth.',                    author: 'Chief Seattle'           },
  { text: 'Small acts, when multiplied by millions of people, can transform the world.', author: 'Howard Zinn'             },
  { text: 'There is no such thing as "away". When we throw anything away, it must go somewhere.', author: 'Annie Leonard' },
  { text: 'Nature provides a free lunch, but only if we control our appetites.',         author: 'William Ruckelshaus'     },
  { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', author: 'Chinese Proverb'       },
  { text: 'We have not inherited the world from our forefathers — we have borrowed it from our children.', author: 'Kashmiri Proverb' },
  { text: 'One touch of nature makes the whole world kin.',                               author: 'William Shakespeare'     },
  { text: 'The world is not a problem to be solved; it is a living being to which we belong.', author: 'Llewelyn Vaughan-Lee' },
]

const CATEGORIES = ['all', 'transport', 'energy', 'food', 'waste', 'shopping', 'nature'] as const
type Category = typeof CATEGORIES[number]

const CAT_COLOR: Record<string, string> = {
  transport: '#22c55e', energy: '#3b82f6', food: '#f59e0b',
  waste: '#ec4899', shopping: '#8b5cf6', nature: '#34d399',
}

const card: React.CSSProperties = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--card-border)',
  borderRadius: '20px',
  padding: '24px',
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function KnowledgePage() {
  const [tab, setTab]               = useState<'flashcards' | 'quotes'>('flashcards')
  const [cardIndex, setCardIndex]   = useState(0)
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [filter, setFilter]         = useState<Category>('all')
  const [search, setSearch]         = useState('')
  const [favorites, setFavorites]   = useState<number[]>([])
  const [favQuotes, setFavQuotes]   = useState<number[]>([])
  const [flipped, setFlipped]       = useState(false)
  const [showFavOnly, setShowFavOnly] = useState(false)
  const [wide, setWide]             = useState(true)
  const [dailyCard]                 = useState(() => FLASH_CARDS[new Date().getDate() % FLASH_CARDS.length])
  const [dailyQuote]                = useState(() => QUOTES[new Date().getDate() % QUOTES.length])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    setWide(mq.matches)
    const h = (e: MediaQueryListEvent) => setWide(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  // Load favorites from localStorage
  useEffect(() => {
    try {
      const f = localStorage.getItem('eco_fav_cards')
      const q = localStorage.getItem('eco_fav_quotes')
      if (f) setFavorites(JSON.parse(f))
      if (q) setFavQuotes(JSON.parse(q))
    } catch {}
  }, [])

  function toggleFavCard(id: number) {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      localStorage.setItem('eco_fav_cards', JSON.stringify(next))
      return next
    })
  }

  function toggleFavQuote(id: number) {
    setFavQuotes(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      localStorage.setItem('eco_fav_quotes', JSON.stringify(next))
      return next
    })
  }

  // Filtered cards
  const filtered = FLASH_CARDS.filter(c => {
    const matchCat  = filter === 'all' || c.category === filter
    const matchSearch = search === '' || c.title.toLowerCase().includes(search.toLowerCase()) || c.fact.toLowerCase().includes(search.toLowerCase())
    const matchFav  = !showFavOnly || favorites.includes(c.id)
    return matchCat && matchSearch && matchFav
  })

  // Single card viewer
  const viewCard = filtered[cardIndex % Math.max(filtered.length, 1)]

  function nextCard()  { setFlipped(false); setTimeout(() => setCardIndex(i => (i + 1) % filtered.length), 150) }
  function prevCard()  { setFlipped(false); setTimeout(() => setCardIndex(i => (i - 1 + filtered.length) % filtered.length), 150) }
  function randomCard(){ setFlipped(false); setTimeout(() => setCardIndex(Math.floor(Math.random() * filtered.length)), 150) }
  function nextQuote() { setQuoteIndex(i => (i + 1) % QUOTES.length) }
  function prevQuote() { setQuoteIndex(i => (i - 1 + QUOTES.length) % QUOTES.length) }

  const currentQuote = QUOTES[quoteIndex]

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 4px' }}>

      {/* ── Header ── */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BookMarked size={22} color="#22c55e" /> Knowledge Hub
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
          EcoFlash cards, sustainability quotes, and daily eco wisdom.
        </p>
      </div>

      {/* ── Daily spotlight ── */}
      <div style={{ display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : '1fr', gap: '16px' }}>

        {/* Daily card */}
        <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '20px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lightbulb size={12} /> Card of the day
          </div>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>{dailyCard.emoji}</div>
          <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text)', marginBottom: '6px' }}>{dailyCard.title}</div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.65 }}>{dailyCard.fact}</p>
          <div style={{ marginTop: '10px' }}>
            <span style={{ fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', backgroundColor: `${CAT_COLOR[dailyCard.category]}18`, color: CAT_COLOR[dailyCard.category], textTransform: 'capitalize' }}>
              {dailyCard.category}
            </span>
          </div>
        </div>

        {/* Daily quote */}
        <div style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '20px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Quote size={12} /> Quote of the day
          </div>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>💬</div>
          <p style={{ fontSize: '14px', color: 'var(--text)', fontStyle: 'italic', lineHeight: 1.7, margin: '0 0 10px', fontWeight: 500 }}>
            "{dailyQuote.text}"
          </p>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>— {dailyQuote.author}</div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {(['flashcards', 'quotes'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '8px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.15s', backgroundColor: tab === t ? '#16a34a' : 'var(--card)', color: tab === t ? '#fff' : 'var(--text-muted)', border: tab === t ? 'none' : '1px solid var(--card-border)' as any, textTransform: 'capitalize' }}>
            {t === 'flashcards' ? '🃏 Flash Cards' : '💬 Quotes'}
          </button>
        ))}
      </div>

      {/* ══════════════════════ FLASH CARDS TAB ══════════════════════ */}
      {tab === 'flashcards' && (
        <>
          {/* Controls */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
              <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type="text" value={search} onChange={e => { setSearch(e.target.value); setCardIndex(0) }}
                placeholder="Search cards…"
                style={{ width: '100%', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '9px 12px 9px 34px', fontSize: '13px', backgroundColor: 'var(--input-bg)', color: 'var(--input-text)', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            {/* Fav toggle */}
            <button onClick={() => { setShowFavOnly(v => !v); setCardIndex(0) }}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 600, border: 'none', cursor: 'pointer', backgroundColor: showFavOnly ? 'rgba(239,68,68,0.1)' : 'var(--card)', color: showFavOnly ? '#ef4444' : 'var(--text-muted)', border: '1px solid var(--card-border)' as any }}>
              <Heart size={13} fill={showFavOnly ? '#ef4444' : 'none'} /> Favourites ({favorites.length})
            </button>
            {/* Random */}
            <button onClick={randomCard}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 600, border: '1px solid var(--card-border)', cursor: 'pointer', backgroundColor: 'var(--card)', color: 'var(--text-muted)' }}>
              <RefreshCw size={13} /> Random
            </button>
          </div>

          {/* Category filter */}
          <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => { setFilter(cat); setCardIndex(0) }}
                style={{ padding: '5px 13px', borderRadius: '9px', fontSize: '12px', fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'all 0.15s', textTransform: 'capitalize', backgroundColor: filter === cat ? (CAT_COLOR[cat] ?? '#16a34a') : 'var(--card)', color: filter === cat ? '#fff' : 'var(--text-muted)', border: filter === cat ? 'none' : '1px solid var(--card-border)' as any }}>
                {cat === 'all' ? '🌍 All' : cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div style={{ ...card, textAlign: 'center', padding: '48px 20px' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔍</div>
              <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>No cards found</div>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>Try a different search or category.</p>
            </div>
          ) : (
            <>
              {/* Big card viewer */}
              <div style={card}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {cardIndex + 1} / {filtered.length}
                  </span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => toggleFavCard(viewCard.id)}
                      style={{ background: 'none', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: favorites.includes(viewCard.id) ? '#ef4444' : 'var(--text-muted)' }}>
                      <Heart size={13} fill={favorites.includes(viewCard.id) ? '#ef4444' : 'none'} color={favorites.includes(viewCard.id) ? '#ef4444' : 'var(--text-muted)'} />
                      {favorites.includes(viewCard.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>

                {/* Card face */}
                <div
                  onClick={() => setFlipped(v => !v)}
                  style={{ cursor: 'pointer', minHeight: '180px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px', background: flipped ? 'rgba(34,197,94,0.04)' : 'var(--bg-secondary)', borderRadius: '16px', border: `1px solid ${flipped ? 'rgba(34,197,94,0.2)' : 'var(--card-border)'}`, transition: 'all 0.25s', userSelect: 'none' }}>
                  {!flipped ? (
                    <>
                      <div style={{ fontSize: '52px', marginBottom: '16px' }}>{viewCard.emoji}</div>
                      <div style={{ fontWeight: 700, fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>{viewCard.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Tap to reveal the fact</div>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: '28px', marginBottom: '14px' }}>💡</div>
                      <p style={{ fontSize: '15px', color: 'var(--text)', lineHeight: 1.7, margin: 0, maxWidth: '500px' }}>{viewCard.fact}</p>
                    </>
                  )}
                </div>

                <div style={{ marginTop: '12px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', backgroundColor: `${CAT_COLOR[viewCard.category]}18`, color: CAT_COLOR[viewCard.category], textTransform: 'capitalize' }}>
                    {viewCard.category}
                  </span>
                </div>

                {/* Prev / Next */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', gap: '10px' }}>
                  <button onClick={prevCard}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, border: '1px solid var(--card-border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <ChevronLeft size={15} /> Prev
                  </button>
                  <button onClick={nextCard}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, border: 'none', backgroundColor: '#16a34a', color: '#fff', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#22c55e')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#16a34a')}
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              {/* Card grid */}
              <div style={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(auto-fill, minmax(260px, 1fr))' : '1fr', gap: '12px' }}>
                {filtered.map((c, idx) => (
                  <div key={c.id}
                    onClick={() => { setCardIndex(idx); setFlipped(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                    style={{ ...card, padding: '16px', cursor: 'pointer', transition: 'all 0.2s', border: cardIndex === idx ? '1px solid rgba(34,197,94,0.4)' : '1px solid var(--card-border)', background: cardIndex === idx ? 'rgba(34,197,94,0.04)' : 'var(--card)' }}
                    onMouseEnter={e => { if (cardIndex !== idx) e.currentTarget.style.backgroundColor = 'var(--bg-secondary)' }}
                    onMouseLeave={e => { if (cardIndex !== idx) e.currentTarget.style.backgroundColor = 'var(--card)' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <span style={{ fontSize: '24px', flexShrink: 0 }}>{c.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text)', marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          {c.title}
                          {favorites.includes(c.id) && <Heart size={11} fill="#ef4444" color="#ef4444" />}
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {c.fact}
                        </p>
                        <span style={{ marginTop: '6px', display: 'inline-block', fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '999px', backgroundColor: `${CAT_COLOR[c.category]}18`, color: CAT_COLOR[c.category], textTransform: 'capitalize' }}>
                          {c.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* ══════════════════════ QUOTES TAB ══════════════════════ */}
      {tab === 'quotes' && (
        <>
          {/* Big quote viewer */}
          <div style={{ ...card, textAlign: 'center', padding: '40px 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{quoteIndex + 1} / {QUOTES.length}</span>
              <button onClick={() => toggleFavQuote(quoteIndex)}
                style={{ background: 'none', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: favQuotes.includes(quoteIndex) ? '#ef4444' : 'var(--text-muted)' }}>
                <Heart size={13} fill={favQuotes.includes(quoteIndex) ? '#ef4444' : 'none'} color={favQuotes.includes(quoteIndex) ? '#ef4444' : 'var(--text-muted)'} />
                {favQuotes.includes(quoteIndex) ? 'Saved' : 'Save'}
              </button>
            </div>

            <Quote size={32} color="rgba(34,197,94,0.3)" style={{ margin: '0 auto 20px' }} />

            <p style={{ fontSize: '20px', fontStyle: 'italic', color: 'var(--text)', lineHeight: 1.7, margin: '0 0 20px', fontWeight: 500, maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
              "{currentQuote.text}"
            </p>

            <div style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '28px' }}>
              — {currentQuote.author}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button onClick={prevQuote}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, border: '1px solid var(--card-border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <button onClick={() => setQuoteIndex(Math.floor(Math.random() * QUOTES.length))}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, border: '1px solid var(--card-border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <RefreshCw size={13} /> Random
              </button>
              <button onClick={nextQuote}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, border: 'none', backgroundColor: '#16a34a', color: '#fff', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#22c55e')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#16a34a')}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* All quotes grid */}
          <div style={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(auto-fill, minmax(280px, 1fr))' : '1fr', gap: '12px' }}>
            {QUOTES.map((q, idx) => (
              <div key={idx}
                onClick={() => setQuoteIndex(idx)}
                style={{ ...card, padding: '18px', cursor: 'pointer', transition: 'all 0.2s', border: quoteIndex === idx ? '1px solid rgba(59,130,246,0.4)' : '1px solid var(--card-border)', background: quoteIndex === idx ? 'rgba(59,130,246,0.04)' : 'var(--card)' }}
                onMouseEnter={e => { if (quoteIndex !== idx) e.currentTarget.style.backgroundColor = 'var(--bg-secondary)' }}
                onMouseLeave={e => { if (quoteIndex !== idx) e.currentTarget.style.backgroundColor = 'var(--card)' }}
              >
                <Quote size={14} color="#3b82f6" style={{ marginBottom: '8px' }} />
                <p style={{ fontSize: '13px', color: 'var(--text)', fontStyle: 'italic', lineHeight: 1.6, margin: '0 0 8px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  "{q.text}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>— {q.author}</span>
                  {favQuotes.includes(idx) && <Heart size={11} fill="#ef4444" color="#ef4444" />}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}