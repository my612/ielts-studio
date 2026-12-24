import { useState } from 'react'
import { FileText, ZoomIn, ZoomOut } from 'lucide-react'

interface PageViewerProps {
  pageImages: string[]
  nativeParagraphs?: Array<{ label?: string; text: string }>
  nativePrompt?: string
  title: string
  darkMode: boolean
}

export function PageViewer({
  pageImages,
  nativeParagraphs,
  nativePrompt,
  title,
  darkMode,
}: PageViewerProps) {
  const [zoom, setZoom] = useState(100)
  const [activePage, setActivePage] = useState<number | 'all'>('all')

  const visibleImages =
    activePage === 'all' ? pageImages : pageImages.slice(activePage, activePage + 1)

  return (
    <div
      className={`flex flex-col h-full overflow-hidden ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100/80 text-slate-900'
      }`}
    >
      {/* Viewer toolbar */}
      <div
        className={`shrink-0 px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="h-4 w-4 text-blue-600 shrink-0" />
          <span className="text-xs font-semibold truncate">{title}</span>
        </div>

        <div className="flex items-center gap-2">
          {pageImages.length > 1 && (
            <div className="flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={() => setActivePage('all')}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                  activePage === 'all'
                    ? 'bg-slate-900 text-white'
                    : darkMode
                      ? 'text-slate-400 hover:bg-slate-800'
                      : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All ({pageImages.length})
              </button>
              {pageImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePage(idx)}
                  className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                    activePage === idx
                      ? 'bg-blue-600 text-white'
                      : darkMode
                        ? 'text-slate-400 hover:bg-slate-800'
                        : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  P{idx + 1}
                </button>
              ))}
            </div>
          )}

          {pageImages.length > 0 && (
            <div className="flex items-center gap-1 border rounded-lg px-1.5 py-0.5 border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(70, z - 15))}
                className="p-1 hover:text-blue-600 cursor-pointer"
                title="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="text-[11px] font-mono-code w-10 text-center">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(175, z + 15))}
                className="p-1 hover:text-blue-600 cursor-pointer"
                title="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable paper area */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        {visibleImages.length > 0 ? (
          <div className="flex flex-col items-center gap-5">
            {visibleImages.map((src, idx) => (
              <div
                key={src}
                style={{ width: `${zoom}%`, maxWidth: '1000px' }}
                className="bg-white rounded-xl shadow-sm border border-slate-200/90 overflow-hidden transition-[width] duration-150"
              >
                <img
                  src={src}
                  alt={`${title} — Page ${idx + 1}`}
                  className="w-full h-auto block select-none"
                  loading="eager"
                />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`max-w-2xl mx-auto rounded-xl border p-6 sm:p-8 shadow-xs ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-200'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <h2 className="font-passage text-2xl font-semibold mb-4">{title}</h2>
            {nativePrompt && (
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {nativePrompt}
              </p>
            )}
            {nativeParagraphs && (
              <div className="space-y-4 font-passage text-[17px] leading-8">
                {nativeParagraphs.map((para, i) => (
                  <p key={i}>
                    {para.label && (
                      <span className="font-sans font-bold text-sm text-blue-700 mr-2">
                        {para.label}
                      </span>
                    )}
                    {para.text}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
