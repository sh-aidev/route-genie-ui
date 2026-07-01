import { useState } from 'react'
import FlightCard from './FlightCard'
import HotelCard from './HotelCard'
import ItineraryPanel from './ItineraryPanel'
import FlowDiagram from './FlowDiagram'
import WeatherBanner from './WeatherBanner'

export default function ResultsView({ data }) {
  const { itinerary, flights, hotels, weather, location, origin_airport, destination_airport, flow_metadata, errors } = data

  return (
    <div className="mt-8 space-y-8">
      {/* Route summary pill */}
      <div className="flex flex-wrap items-center gap-3">
        <RoutePill airport={origin_airport} />
        <span className="text-slate-400 text-lg">→</span>
        <RoutePill airport={destination_airport} highlight />
        {location && (
          <span className="text-sm text-slate-500 ml-2">
            {location.formatted_address}
          </span>
        )}
      </div>

      {/* Weather */}
      {weather && weather.entries?.length > 0 && <WeatherBanner weather={weather} />}

      {/* Agent flow */}
      <section>
        <SectionTitle>Agent Pipeline</SectionTitle>
        <FlowDiagram metadata={flow_metadata} />
      </section>

      {/* Flights */}
      <FlightsSection flights={flights} />

      {/* Hotels */}
      <section>
        <SectionTitle>
          Hotels
          <span className="ml-2 text-sm font-normal text-slate-400">
            {hotels.length} option{hotels.length !== 1 ? 's' : ''}
          </span>
        </SectionTitle>
        {hotels.length === 0 ? (
          <Empty>No hotels found.</Empty>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {hotels.map((h) => <HotelCard key={h.id} hotel={h} />)}
          </div>
        )}
      </section>

      {/* Itinerary */}
      <section>
        <SectionTitle>Your Itinerary</SectionTitle>
        <ItineraryPanel markdown={itinerary} />
      </section>

      {/* Errors */}
      {Object.keys(errors).length > 0 && (
        <section>
          <SectionTitle>Warnings</SectionTitle>
          <div className="space-y-2">
            {Object.entries(errors).map(([k, v]) => (
              <div key={k} className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2">
                <span className="font-medium">{k}:</span> {v}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function FlightsSection({ flights }) {
  const [showMore, setShowMore] = useState(false)
  const best   = flights[0]
  const others = flights.slice(1)

  return (
    <section>
      <SectionTitle>
        Flights
        <span className="ml-2 text-sm font-normal text-slate-400">
          {flights.length} option{flights.length !== 1 ? 's' : ''}
        </span>
      </SectionTitle>

      {flights.length === 0 ? (
        <Empty>No flights found within budget.</Empty>
      ) : (
        <div className="space-y-3">
          {/* Best pick */}
          <div className="relative">
            <span className="absolute -top-2.5 left-4 z-10 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
              Best price
            </span>
            <FlightCard flight={best} />
          </div>

          {/* Other options */}
          {others.length > 0 && (
            <>
              <button
                onClick={() => setShowMore(v => !v)}
                className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium py-2 flex items-center justify-center gap-1.5 border border-dashed border-blue-200 rounded-xl hover:bg-blue-50 transition-colors"
              >
                {showMore
                  ? `Hide other options`
                  : `Show ${others.length} more option${others.length > 1 ? 's' : ''}`}
                <svg
                  className={`w-3.5 h-3.5 transition-transform ${showMore ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showMore && (
                <div className="space-y-3">
                  {others.map((f, i) => (
                    <div key={f.id} className="relative">
                      <span className="absolute -top-2.5 left-4 z-10 bg-slate-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                        Option {i + 2}
                      </span>
                      <FlightCard flight={f} />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}

function RoutePill({ airport, highlight }) {
  if (!airport) return null
  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${highlight ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200'}`}>
      <span className={`font-bold text-lg ${highlight ? 'text-blue-700' : 'text-slate-700'}`}>
        {airport.iata_code}
      </span>
      <span className="text-xs text-slate-500">{airport.city_name}</span>
    </div>
  )
}

function SectionTitle({ children }) {
  return (
    <h2 className="text-base font-semibold text-slate-700 mb-4 flex items-center gap-2">
      {children}
    </h2>
  )
}

function Empty({ children }) {
  return <p className="text-sm text-slate-400 italic">{children}</p>
}
