import { useEffect, useState } from 'react'
import { resolveMediaUrl } from '../services/googleDrive'

export function useResolvedMedia(src: string | undefined): {
  url: string | undefined
  loading: boolean
  error: string | null
} {
  const isDrive = Boolean(src?.startsWith('gdrive://'))
  const [url, setUrl] = useState<string | undefined>(isDrive ? undefined : src)
  const [loading, setLoading] = useState<boolean>(isDrive)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!src) {
      setUrl(undefined)
      setLoading(false)
      setError(null)
      return
    }
    if (!src.startsWith('gdrive://')) {
      setUrl(src)
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false
    // Clear previous blob URL immediately so stale media never plays while the next file loads
    setUrl(undefined)
    setLoading(true)
    setError(null)

    resolveMediaUrl(src)
      .then((resolved) => {
        if (!cancelled) {
          setUrl(resolved)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load media')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [src])

  return { url, loading, error }
}
