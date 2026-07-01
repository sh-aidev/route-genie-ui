import { Star, MapPin, Users } from 'lucide-react'

const SOURCE_BADGE = {
  google:  { label: 'Google',   cls: 'bg-green-100 text-green-700' },
  booking: { label: 'Booking',  cls: 'bg-blue-100 text-blue-700' },
}

function StarRating({ rating }) {
  if (!rating) return null
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={12}
          className={i < full ? 'fill-amber-400 text-amber-400' : i === full && half ? 'fill-amber-200 text-amber-400' : 'text-slate-200'}
        />
      ))}
      <span className="ml-1 text-xs text-slate-500">{rating}</span>
    </div>
  )
}

export default function HotelCard({ hotel }) {
  const badge = SOURCE_BADGE[hotel.source] || { label: hotel.source, cls: 'bg-slate-100 text-slate-600' }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
      {/* Image */}
      <div className="h-40 bg-slate-100 relative overflow-hidden">
        {hotel.image_url ? (
          <img
            src={hotel.image_url}
            alt={hotel.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🏨</div>
        )}
        <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>
          {badge.label}
        </span>
        {hotel.stars && (
          <span className="absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
            {'★'.repeat(hotel.stars)}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
          {hotel.name}
        </h3>

        {hotel.address && (
          <p className="text-xs text-slate-400 flex items-start gap-1">
            <MapPin size={11} className="mt-0.5 shrink-0" />
            <span className="line-clamp-1">{hotel.address}</span>
          </p>
        )}

        <StarRating rating={hotel.rating} />

        {hotel.review_count && (
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Users size={11} />
            {hotel.review_count.toLocaleString()} reviews
          </p>
        )}

        <div className="mt-auto pt-2 border-t border-slate-100 flex items-end justify-between">
          {hotel.price_per_night ? (
            <div>
              <p className="text-base font-bold text-slate-800">
                {hotel.currency} {hotel.price_per_night.toFixed(0)}
                <span className="text-xs font-normal text-slate-400">/night</span>
              </p>
              {hotel.total_price && (
                <p className="text-xs text-slate-400">
                  {hotel.currency} {hotel.total_price.toFixed(0)} total
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">Price not available</p>
          )}

          {hotel.booking_url && (
            <a
              href={hotel.booking_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline"
            >
              Book →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
