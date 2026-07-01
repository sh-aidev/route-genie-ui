export default function Header() {
  return (
    <header className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
        <span className="text-3xl">🧞</span>
        <div>
          <h1 className="text-xl font-bold text-slate-800 leading-tight">Route Genie</h1>
          <p className="text-xs text-slate-400">AI-powered travel itinerary planner</p>
        </div>
      </div>
    </header>
  )
}
