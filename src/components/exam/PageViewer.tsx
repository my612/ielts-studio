import { useState } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import { useResolvedMedia } from '../../hooks/useResolvedMedia'

function ResolvedPageImage({ src, alt }: { src: string; alt: string }) {
  const { url, loading, error } = useResolvedMedia(src)

  if (loading) {
    return (
      <div className="w-full aspect-[3/4] flex items-center justify-center bg-[#F9FAFB] text-xs font-mono-code text-[#6B7280]">
        Loading page from Google Drive...
      </div>
    )
  }

  if (error || !url) {
    return (
      <div className="w-full p-8 text-center text-xs text-[#B91C1C] bg-[#FEF2F2]">
        {error || 'Image unavailable'}
      </div>
    )
  }

  return <img src={url} alt={alt} className="w-full h-auto block select-none" loading="eager" />
}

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
        darkMode ? 'bg-[#0B0F19] text-[#F9FAFB]' : 'bg-[#EAECEF] text-[#111827]'
      }`}
    >
      {/* Official Instruction Strip */}
      <div
        className={`shrink-0 px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 ${
          darkMode ? 'bg-[#1F2937] border-[#374151]' : 'bg-[#F1F3F5] border-[#D1D5DB]'
        }`}
      >
        <span className="text-xs font-semibold truncate">{title}</span>

        <div className="flex items-center gap-2">
          {pageImages.length > 1 && (
            <div className="flex items-center border border-[#D1D5DB] dark:border-[#4B5563] rounded-[3px] overflow-hidden">
              <button
                type="button"
                onClick={() => setActivePage('all')}
                className={`px-2 py-0.5 text-[11px] font-semibold cursor-pointer border-r border-[#D1D5DB] dark:border-[#4B5563] ${
                  activePage === 'all'
                    ? 'bg-[#111827] text-white'
                    : darkMode
                      ? 'bg-[#1F2937] text-[#D1D5DB]'
                      : 'bg-white text-[#374151] hover:bg-[#F3F4F6]'
                }`}
              >
                All ({pageImages.length})
              </button>
              {pageImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePage(idx)}
                  className={`px-2 py-0.5 text-[11px] font-mono-code font-semibold cursor-pointer border-r last:border-r-0 border-[#D1D5DB] dark:border-[#4B5563] ${
                    activePage === idx
                      ? 'bg-[#111827] text-white'
                      : darkMode
                        ? 'bg-[#1F2937] text-[#D1D5DB]'
                        : 'bg-white text-[#374151] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}

          {pageImages.length > 0 && (
            <div
              className={`flex items-center gap-1 border rounded-[3px] px-1.5 py-0.5 ${
                darkMode ? 'border-[#4B5563] bg-[#111827]' : 'border-[#D1D5DB] bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(70, z - 15))}
                className="p-0.5 hover:text-[#C8102E] cursor-pointer"
                title="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="text-[11px] font-mono-code w-9 text-center">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(175, z + 15))}
                className="p-0.5 hover:text-[#C8102E] cursor-pointer"
                title="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Paper Canvas */}
      <div className="flex-1 overflow-auto p-4 sm:p-5">
        {visibleImages.length > 0 ? (
          <div className="flex flex-col items-center gap-4">
            {visibleImages.map((src, idx) => (
              <div
                key={src}
                style={{ width: `${zoom}%`, maxWidth: '1000px' }}
                className="bg-white border border-[#D1D5DB] shadow-xs overflow-hidden transition-[width] duration-150"
              >
                <ResolvedPageImage src={src} alt={`${title} — Page ${idx + 1}`} />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`max-w-2xl mx-auto border p-6 sm:p-8 ${
              darkMode
                ? 'bg-[#111827] border-[#374151] text-[#E5E7EB]'
                : 'bg-white border-[#D1D5DB] text-[#111827]'
            }`}
          >
            <h2 className="font-passage text-2xl font-medium mb-4">{title}</h2>
            {nativePrompt && (
              <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
                {nativePrompt}
              </p>
            )}
            {nativeParagraphs && (
              <div className="space-y-4 font-passage text-[17px] leading-8">
                {nativeParagraphs.map((para, i) => (
                  <p key={i}>
                    {para.label && (
                      <span className="font-sans font-bold text-sm text-[#C8102E] mr-2">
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
