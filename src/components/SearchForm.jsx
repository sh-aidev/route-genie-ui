import { useState } from 'react'
import { MapPin, Calendar, DollarSign, Users, Search } from 'lucide-react'
import PlacesAutocomplete from './PlacesAutocomplete'

const DEFAULT = {
  location: '',
  origin: '',
  from_date: '',
  to_date: '',
  budget: '',
  currency: 'USD',
  passengers: 1,
}

export default function SearchForm({ onSearch, loading }) {
  const [form, setForm] = useState(DEFAULT)

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSearch({ ...form, budget: parseFloat(form.budget), passengers: parseInt(form.passengers) })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6"
    >
      <h2 className="text-lg font-semibold text-slate-700 mb-5">Plan your trip</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Origin */}
        <Field icon={<MapPin size={16} />} label="From">
          <PlacesAutocomplete
            required
            placeholder="Mumbai, JFK, London…"
            value={form.origin}
            onChange={(val) => setForm((f) => ({ ...f, origin: val }))}
          />
        </Field>

        {/* Destination */}
        <Field icon={<MapPin size={16} className="text-blue-500" />} label="To">
          <PlacesAutocomplete
            required
            placeholder="Manali, Paris, Tokyo…"
            value={form.location}
            onChange={(val) => setForm((f) => ({ ...f, location: val }))}
          />
        </Field>

        {/* Departure */}
        <Field icon={<Calendar size={16} />} label="Departure">
          <input
            required
            type="date"
            value={form.from_date}
            onChange={set('from_date')}
            className={inputCls}
          />
        </Field>

        {/* Return */}
        <Field icon={<Calendar size={16} />} label="Return">
          <input
            required
            type="date"
            value={form.to_date}
            onChange={set('to_date')}
            className={inputCls}
          />
        </Field>

        {/* Budget */}
        <Field icon={<DollarSign size={16} />} label="Budget">
          <div className="flex">
            <input
              required
              type="number"
              min="1"
              placeholder="1500"
              value={form.budget}
              onChange={set('budget')}
              className={`${inputCls} rounded-r-none flex-1`}
            />
            <select
              value={form.currency}
              onChange={set('currency')}
              className="border border-l-0 border-slate-200 rounded-r-lg px-2 text-sm bg-slate-50 text-slate-600"
            >
              {['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </Field>

        {/* Passengers */}
        <Field icon={<Users size={16} />} label="Passengers">
          <input
            required
            type="number"
            min="1"
            max="9"
            value={form.passengers}
            onChange={set('passengers')}
            className={inputCls}
          />
        </Field>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium px-6 py-2.5 rounded-xl transition-colors"
        >
          <Search size={16} />
          {loading ? 'Planning…' : 'Plan my trip'}
        </button>
      </div>
    </form>
  )
}

function Field({ icon, label, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1.5">
        {icon}
        {label}
      </label>
      {children}
    </div>
  )
}

const inputCls =
  'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
