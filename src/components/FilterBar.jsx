import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import useFeedStore from '../store/feedStore.js'

const SPEED_OPTIONS = [
  { key: 'any',    label: 'Any length' },
  { key: 'quick',  label: 'Quick <2m' },
  { key: 'short',  label: 'Short 2–5m' },
  { key: 'medium', label: 'Medium 5–10m' },
]

const ChevronIcon = ({ open }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    fill="currentColor"
    className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
  >
    <path
      fillRule="evenodd"
      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
      clipRule="evenodd"
    />
  </svg>
)

export default function FilterBar({ onNotInterested } = {}) {
  const activeFilter = useFeedStore((s) => s.activeFilter)
  const setFilter = useFeedStore((s) => s.setFilter)
  const speedFilter = useFeedStore((s) => s.speedFilter)
  const setSpeedFilter = useFeedStore((s) => s.setSpeedFilter)
  const shuffleEnabled = useFeedStore((s) => s.shuffleEnabled)
  const toggleShuffle = useFeedStore((s) => s.toggleShuffle)
  const channels = useFeedStore((s) => s.channels)
  const ALL_TAGS = [...new Set(channels.flatMap((c) => c.tags))].sort()

  const [topicOpen, setTopicOpen] = useState(false)
  const [speedOpen, setSpeedOpen] = useState(false)
  const [topicPos, setTopicPos] = useState({ top: 0, left: 0 })
  const [speedPos, setSpeedPos] = useState({ top: 0, left: 0 })

  const containerRef = useRef(null)
  const topicBtnRef = useRef(null)
  const speedBtnRef = useRef(null)
  const topicDropRef = useRef(null)
  const speedDropRef = useRef(null)

  // Close dropdowns when clicking outside both the bar and the portaled dropdowns
  useEffect(() => {
    if (!topicOpen && !speedOpen) return
    const onPointerDown = (e) => {
      if (
        !containerRef.current?.contains(e.target) &&
        !topicDropRef.current?.contains(e.target) &&
        !speedDropRef.current?.contains(e.target)
      ) {
        setTopicOpen(false)
        setSpeedOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [topicOpen, speedOpen])

  function handleTopicClick() {
    if (!topicOpen) {
      const rect = topicBtnRef.current?.getBoundingClientRect()
      if (rect) setTopicPos({ top: rect.bottom + 4, left: rect.left })
    }
    setTopicOpen((v) => !v)
    setSpeedOpen(false)
  }

  function handleSpeedClick() {
    if (!speedOpen) {
      const rect = speedBtnRef.current?.getBoundingClientRect()
      if (rect) setSpeedPos({ top: rect.bottom + 4, left: rect.left })
    }
    setSpeedOpen((v) => !v)
    setTopicOpen(false)
  }

  const topicLabel = activeFilter === 'all' ? 'All topics' : activeFilter
  const speedLabel = SPEED_OPTIONS.find((o) => o.key === speedFilter)?.label ?? 'Any length'
  const speedActive = speedFilter !== 'any'

  return (
    <div
      ref={containerRef}
      className="shrink-0 max-w-full px-4 py-2 flex items-center gap-2 overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: 'none' }}
    >
      {/* Topic filter trigger */}
      <button
        ref={topicBtnRef}
        onClick={handleTopicClick}
        aria-haspopup="listbox"
        aria-expanded={topicOpen}
        className="shrink-0 flex items-center gap-2 h-11 px-4 rounded-full bg-neutral-800 border border-neutral-700 text-sm font-medium text-neutral-200 transition-colors active:bg-neutral-700"
      >
        <span>{topicLabel}</span>
        <ChevronIcon open={topicOpen} />
      </button>

      {/* Speed filter trigger */}
      <button
        ref={speedBtnRef}
        onClick={handleSpeedClick}
        aria-haspopup="listbox"
        aria-expanded={speedOpen}
        className={`shrink-0 flex items-center gap-2 h-11 px-4 rounded-full border text-sm font-medium transition-colors
          ${speedActive
            ? 'bg-white text-[#0d0d0d] border-white'
            : 'bg-neutral-800 border-neutral-700 text-neutral-200 active:bg-neutral-700'
          }`}
      >
        <span>{speedLabel}</span>
        <ChevronIcon open={speedOpen} />
      </button>

      {/* Shuffle toggle */}
      <button
        onClick={toggleShuffle}
        aria-label="Shuffle feed"
        aria-pressed={shuffleEnabled}
        className={`shrink-0 flex items-center justify-center h-11 w-11 rounded-full border transition-colors
          ${shuffleEnabled
            ? 'bg-orange-500/20 border-orange-500 text-orange-400'
            : 'bg-neutral-800 border-neutral-700 text-neutral-400 active:bg-neutral-700'
          }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className="w-4 h-4">
          <polyline points="16 3 21 3 21 8" />
          <line x1="4" y1="20" x2="21" y2="3" />
          <polyline points="21 16 21 21 16 21" />
          <line x1="15" y1="15" x2="21" y2="21" />
        </svg>
      </button>

      {typeof onNotInterested === 'function' && (
        <button
          type="button"
          onClick={() => onNotInterested()}
          aria-label="Not interested — hide this video from your feed"
          className="shrink-0 flex items-center justify-center h-11 w-11 rounded-full border border-neutral-700 bg-neutral-800 text-neutral-400 transition-colors active:bg-neutral-700"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
            aria-hidden
          >
            <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
            <path d="M14.084 14.158a3 3 0 1 1-4.121-4.121" />
            <path d="M17.479 17.499a10.75 10.75 0 0 1-5.48 2.501c-4.703 0-8.732-3.013-10.55-7.196a1 1 0 0 1 0-.804 10.74 10.74 0 0 1 2.188-3.417" />
            <path d="m2 2 20 20" />
          </svg>
        </button>
      )}

      {/* Topic dropdown — portaled to body to escape overflow-x-auto clipping */}
      {topicOpen && createPortal(
        <div
          ref={topicDropRef}
          role="listbox"
          aria-label="Filter by topic"
          style={{ position: 'fixed', top: topicPos.top, left: topicPos.left, zIndex: 9999 }}
          className="min-w-48 rounded-2xl bg-neutral-900 border border-neutral-700 p-3 shadow-xl"
        >
          <div className="flex flex-wrap gap-2">
            {['all', ...ALL_TAGS].map((tag) => {
              const isActive = activeFilter === tag
              return (
                <button
                  key={tag}
                  role="option"
                  aria-selected={isActive}
                  aria-pressed={isActive}
                  onClick={() => { setFilter(tag); setTopicOpen(false) }}
                  className={`h-11 px-4 rounded-full text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-white text-[#0d0d0d]'
                      : 'bg-neutral-800 text-neutral-300 border border-neutral-700 active:bg-neutral-700'
                    }`}
                >
                  {tag === 'all' ? 'All' : tag}
                </button>
              )
            })}
          </div>
        </div>,
        document.body
      )}

      {/* Speed dropdown — portaled to body to escape overflow-x-auto clipping */}
      {speedOpen && createPortal(
        <div
          ref={speedDropRef}
          role="listbox"
          aria-label="Filter by duration"
          style={{ position: 'fixed', top: speedPos.top, left: speedPos.left, zIndex: 9999 }}
          className="min-w-44 rounded-2xl bg-neutral-900 border border-neutral-700 p-3 shadow-xl"
        >
          <div className="flex flex-wrap gap-2">
            {SPEED_OPTIONS.map(({ key, label }) => {
              const isActive = speedFilter === key
              return (
                <button
                  key={key}
                  role="option"
                  aria-selected={isActive}
                  aria-pressed={isActive}
                  onClick={() => { setSpeedFilter(key); setSpeedOpen(false) }}
                  className={`h-11 px-4 rounded-full text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-white text-[#0d0d0d]'
                      : 'bg-neutral-800 text-neutral-300 border border-neutral-700 active:bg-neutral-700'
                    }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
