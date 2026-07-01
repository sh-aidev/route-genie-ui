import { Plane, Clock, ArrowRight } from 'lucide-react'

function fmtTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function fmtDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function fmtDuration(pt) {
  if (!pt) return null
  const h = pt.match(/(\d+)H/)?.[1]
  const m = pt.match(/(\d+)M/)?.[1]
  return [h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ')
}

const SOURCE_BADGE = {
  duffel:   { label: 'Duffel',   cls: 'bg-violet-100 text-violet-700' },
  rapidapi: { label: 'Booking',  cls: 'bg-blue-100 text-blue-700' },
  indigo:   { label: 'IndiGo',   cls: 'bg-indigo-100 text-indigo-700' },
}

export default function FlightCard({ flight }) {
  const badge = SOURCE_BADGE[flight.source] || { label: flight.source, cls: 'bg-slate-100 text-slate-600' }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Plane size={16} className="text-blue-500" />
          <span className="text-sm font-medium text-slate-600">
            {flight.slices[0]?.segments[0]?.marketing_carrier || 'Unknown airline'}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>
            {badge.label}
          </span>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-slate-800">
            {flight.total_amount} {flight.total_currency}
          </p>
          <p className="text-xs text-slate-400">total</p>
        </div>
      </div>

      <div className="space-y-3">
        {flight.slices.map((slice, i) => (
          <SliceRow key={i} slice={slice} label={i === 0 ? 'Outbound' : 'Return'} />
        ))}
      </div>
    </div>
  )
}

function SliceRow({ slice, label }) {
  const seg = slice.segments[0]
  return (
    <div className="bg-slate-50 rounded-xl px-4 py-3">
      <p className="text-xs text-slate-400 mb-2 font-medium uppercase tracking-wide">{label}</p>
      <div className="flex items-center gap-3">
        <div className="text-center min-w-[60px]">
          <p className="text-base font-bold text-slate-800">{fmtTime(seg?.departing_at)}</p>
          <p className="text-xs text-slate-500">{slice.origin}</p>
          <p className="text-xs text-slate-400">{fmtDate(seg?.departing_at)}</p>
        </div>

        <div className="flex-1 flex flex-col items-center gap-1">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Clock size={11} />
            {fmtDuration(slice.duration || seg?.duration) || '—'}
          </p>
          <div className="w-full flex items-center gap-1">
            <div className="flex-1 h-px bg-slate-300" />
            <ArrowRight size={12} className="text-slate-400" />
          </div>
          <p className="text-xs text-slate-400">
            {slice.segments.length > 1 ? `${slice.segments.length - 1} stop` : 'Direct'}
          </p>
        </div>

        <div className="text-center min-w-[60px]">
          <p className="text-base font-bold text-slate-800">{fmtTime(seg?.arriving_at)}</p>
          <p className="text-xs text-slate-500">{slice.destination}</p>
          <p className="text-xs text-slate-400">{fmtDate(seg?.arriving_at)}</p>
        </div>
      </div>
    </div>
  )
}
