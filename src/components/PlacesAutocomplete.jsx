import { useState, useRef, useEffect } from 'react'
import { MapPin, X, Loader } from 'lucide-react'

const PLACES_KEY = import.meta.env.VITE_GOOGLE_PLACES_KEY

export default function PlacesAutocomplete({ value, onChange, placeholder, required }) {
  const [query, setQuery]         = useState(value || '')
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen]           = useState(false)
  const [fetching, setFetching]   = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const timerRef = useRef(null)
  const wrapRef  = useRef(null)

  useEffect(() => {
    function onOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  async function fetchSuggestions(input) {
    setFetching(true)
    try {
      const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json')
      url.searchParams.set('input', input)
      url.searchParams.set('types', 'geocode')
      url.searchParams.set('key', PLACES_KEY)

      const res  = await fetch(url.toString())
      const data = await res.json()

      if (data.status === 'OK' || data.status === 'ZERO_RESULTS') {
        const list = (data.predictions || []).map(p => ({
          description: p.description,
          place_id: p.place_id,
        }))
        setSuggestions(list)
        setOpen(list.length > 0)
      } else {
        console.error('Places API error:', data.status, data.error_message)
        setSuggestions([])
        setOpen(false)
      }
    } catch (err) {
      console.error('Places autocomplete fetch failed:', err)
      setSuggestions([])
      setOpen(false)
    } finally {
      setFetching(false)
    }
  }

  function handleChange(e) {
    const val = e.target.value
    setQuery(val)
    onChange(val)
    setActiveIdx(-1)
    clearTimeout(timerRef.current)
    if (val.length < 2) { setSuggestions([]); setOpen(false); return }
    timerRef.current = setTimeout(() => fetchSuggestions(val), 300)
  }

  function handleSelect(s) {
    setQuery(s.description)
    onChange(s.description)
    setSuggestions([])
    setOpen(false)
    setActiveIdx(-1)
  }

  function handleKeyDown(e) {
    if (!open) return
    if (e.key === 'ArrowDown')  { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && activeIdx >= 0) { e.preventDefault(); handleSelect(suggestions[activeIdx]) }
    else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative flex items-center">
        <input
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          required={required}
          autoComplete="off"
          className="w-full border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          {fetching ? (
            <Loader size={13} className="animate-spin" />
          ) : query ? (
            <button type="button" className="pointer-events-auto" onClick={() => { setQuery(''); onChange(''); setSuggestions([]); setOpen(false) }}>
              <X size={13} className="hover:text-slate-600" />
            </button>
          ) : null}
        </span>
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
          {suggestions.map((s, i) => (
            <li key={s.place_id}>
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => handleSelect(s)}
                className={`w-full text-left px-3 py-2.5 text-sm flex items-center gap-2 border-b border-slate-100 last:border-0 transition-colors ${
                  i === activeIdx ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <MapPin size={13} className="text-blue-400 shrink-0" />
                <span className="line-clamp-1">{s.description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
