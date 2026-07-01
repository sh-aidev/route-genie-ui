import { useState } from 'react'
import SearchForm from './components/SearchForm'
import ResultsView from './components/ResultsView'
import Header from './components/Header'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSearch(formData) {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
      const res = await fetch(`${API}/api/v1/itinerary/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.detail || `HTTP ${res.status}`)
      }
      setResult(await res.json())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <SearchForm onSearch={handleSearch} loading={loading} />
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}
        {loading && <LoadingState />}
        {result && !loading && <ResultsView data={result} />}
      </main>
    </div>
  )
}

function LoadingState() {
  const steps = [
    'Resolving airports & location…',
    'Checking weather forecast…',
    'Searching flights…',
    'Finding hotels…',
    'Crafting your itinerary…',
  ]
  const [step] = useState(0)
  return (
    <div className="mt-10 flex flex-col items-center gap-6">
      <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-slate-500 text-sm animate-pulse">{steps[step % steps.length]}</p>
      <p className="text-slate-400 text-xs">This usually takes 20–30 seconds</p>
    </div>
  )
}
