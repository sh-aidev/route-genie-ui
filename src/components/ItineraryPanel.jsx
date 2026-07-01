import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function ItineraryPanel({ markdown }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="prose-itinerary">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            table: ({ children }) => (
              <div className="overflow-x-auto my-4">
                <table className="min-w-full text-sm border-collapse border border-slate-200 rounded-lg overflow-hidden">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className="bg-slate-50 text-slate-600 font-semibold">{children}</thead>
            ),
            tbody: ({ children }) => (
              <tbody className="divide-y divide-slate-100">{children}</tbody>
            ),
            tr: ({ children }) => <tr className="hover:bg-slate-50 transition-colors">{children}</tr>,
            th: ({ children }) => (
              <th className="px-4 py-2.5 text-left border-b border-slate-200 whitespace-nowrap">{children}</th>
            ),
            td: ({ children }) => (
              <td className="px-4 py-2.5 text-slate-700">{children}</td>
            ),
          }}
        >
          {markdown}
        </ReactMarkdown>
      </div>
    </div>
  )
}
