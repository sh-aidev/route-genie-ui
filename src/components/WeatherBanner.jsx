import { Cloud } from 'lucide-react'

const WEATHER_EMOJI = {
  clear: '☀️', sun: '☀️', cloud: '☁️', rain: '🌧️',
  snow: '❄️', fog: '🌫️', thunder: '⛈️', mist: '🌫️',
}

function weatherEmoji(desc = '') {
  const d = desc.toLowerCase()
  for (const [k, v] of Object.entries(WEATHER_EMOJI)) {
    if (d.includes(k)) return v
  }
  return '🌤️'
}

export default function WeatherBanner({ weather }) {
  return (
    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Cloud size={16} className="text-sky-500" />
        <span className="text-sm font-medium text-sky-700">
          Weather · {weather.location}
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {weather.entries.map((entry, i) => (
          <div
            key={i}
            className="flex-shrink-0 bg-white rounded-xl border border-sky-100 px-3 py-2 text-center min-w-[80px]"
          >
            <p className="text-xl">{weatherEmoji(entry.description)}</p>
            <p className="text-xs font-medium text-slate-600 mt-1">
              {new Date(entry.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
            </p>
            <p className="text-xs text-slate-500 mt-0.5 capitalize line-clamp-1">{entry.description}</p>
            <p className="text-xs font-semibold text-slate-700 mt-1">
              {Math.round(entry.temp_min)}° – {Math.round(entry.temp_max)}°C
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
