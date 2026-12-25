import { useEffect, useRef, useState } from 'react'
import { Headphones, Lock, Pause, Play, RotateCcw, Unlock, Volume2 } from 'lucide-react'
import { useResolvedMedia } from '../../hooks/useResolvedMedia'
import { resolveMediaUrl } from '../../services/googleDrive'
import { formatDuration } from '../../utils/grading'

interface AudioPlaylistPlayerProps {
  tracks: string[]
  partLabel: string
  darkMode: boolean
}

export function AudioPlaylistPlayer({
  tracks,
  partLabel,
  darkMode,
}: AudioPlaylistPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const autoPlayNextRef = useRef(false)
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [examLock, setExamLock] = useState(false)

  // Reset when switching parts
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
    autoPlayNextRef.current = false
    setTrackIndex(0)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
  }, [tracks])

  const rawSrc = tracks[trackIndex]
  const { url: currentSrc, loading: loadingAudio } = useResolvedMedia(rawSrc)

  // Preload the next track in the background so Track 1 -> Track 2 transition is instant
  useEffect(() => {
    const nextTrack = tracks[trackIndex + 1]
    if (nextTrack && nextTrack.startsWith('gdrive://')) {
      void resolveMediaUrl(nextTrack).catch(() => {})
    }
  }, [tracks, trackIndex])

  // Force clean reload and handle deferred autoplay whenever the resolved track URL changes
  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    el.pause()
    setCurrentTime(0)
    setDuration(0)
    if (!currentSrc) {
      setIsPlaying(false)
      return
    }
    el.load()
    el.playbackRate = playbackRate
    if (autoPlayNextRef.current) {
      autoPlayNextRef.current = false
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false))
    } else {
      setIsPlaying(false)
    }
  }, [currentSrc])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate
    }
  }, [playbackRate])

  const togglePlay = () => {
    const el = audioRef.current
    if (!el || !currentSrc || loadingAudio) return
    if (isPlaying) {
      el.pause()
      setIsPlaying(false)
    } else {
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    }
  }

  const handleSelectTrack = (idx: number) => {
    if (idx === trackIndex) return
    if (audioRef.current) {
      audioRef.current.pause()
    }
    autoPlayNextRef.current = false
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setTrackIndex(idx)
  }

  const handleEnded = () => {
    if (trackIndex < tracks.length - 1) {
      autoPlayNextRef.current = true
      setTrackIndex((i) => i + 1)
    } else {
      setIsPlaying(false)
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (examLock || !audioRef.current) return
    const next = Number(e.target.value)
    audioRef.current.currentTime = next
    setCurrentTime(next)
  }

  if (tracks.length === 0) {
    return (
      <div
        className={`px-4 py-2 border-b text-xs flex items-center gap-2 ${
          darkMode
            ? 'bg-[#1F2937] border-[#374151] text-[#9CA3AF]'
            : 'bg-[#F1F3F5] border-[#D1D5DB] text-[#4B5563]'
        }`}
      >
        <Headphones className="h-3.5 w-3.5" />
        <span>No audio file attached to this sample part.</span>
      </div>
    )
  }

  return (
    <div
      className={`shrink-0 px-4 py-2 border-b flex flex-wrap items-center gap-3 ${
        darkMode
          ? 'bg-[#1F2937] border-[#374151] text-[#F9FAFB]'
          : 'bg-[#F1F3F5] border-[#D1D5DB] text-[#111827]'
      }`}
    >
      <audio
        ref={audioRef}
        src={currentSrc}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
        onEnded={handleEnded}
      />

      <button
        type="button"
        onClick={togglePlay}
        disabled={loadingAudio || !currentSrc}
        className="h-8 w-8 rounded-[4px] bg-[#111827] hover:bg-[#C8102E] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        title={loadingAudio ? 'Loading track...' : isPlaying ? 'Pause audio' : 'Play audio'}
      >
        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
      </button>

      {!examLock && (
        <button
          type="button"
          onClick={() => {
            if (!audioRef.current) return
            audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10)
          }}
          className={`p-1.5 rounded-[4px] border transition-colors cursor-pointer ${
            darkMode
              ? 'border-[#4B5563] text-[#D1D5DB] hover:bg-[#374151]'
              : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-[#E5E7EB]'
          }`}
          title="Rewind 10 seconds"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}

      <div className="flex-1 min-w-[180px] flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold flex items-center gap-1.5">
            <Volume2 className={`h-3.5 w-3.5 ${isPlaying ? 'text-[#C8102E]' : 'text-[#6B7280]'}`} />
            <span>{partLabel}</span>
            {tracks.length > 1 && (
              <span className="text-[#6B7280] font-normal">
                · Track {trackIndex + 1} of {tracks.length}
              </span>
            )}
            {loadingAudio && (
              <span className="text-[10px] font-mono-code text-[#6B7280] ml-1">
                Loading track...
              </span>
            )}
            {!loadingAudio && isPlaying && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C8102E] ml-1">
                Audio Playing
              </span>
            )}
          </span>
          <span className="font-mono-code text-[#4B5563] dark:text-[#D1D5DB]">
            {formatDuration(Math.floor(currentTime))} / {formatDuration(Math.floor(duration))}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.5}
          value={currentTime}
          onChange={handleSeek}
          disabled={examLock || loadingAudio}
          className="w-full h-1.5 accent-[#111827] cursor-pointer disabled:cursor-not-allowed"
        />
      </div>

      {tracks.length > 1 && !examLock && (
        <div className="flex items-center gap-1">
          {tracks.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectTrack(idx)}
              className={`px-2 py-1 rounded-[3px] text-[11px] font-semibold border cursor-pointer ${
                idx === trackIndex
                  ? 'bg-[#111827] text-white border-[#111827]'
                  : darkMode
                    ? 'bg-[#111827] text-[#D1D5DB] border-[#4B5563]'
                    : 'bg-white text-[#374151] border-[#D1D5DB] hover:bg-[#E5E7EB]'
              }`}
            >
              Track {idx + 1}
            </button>
          ))}
        </div>
      )}

      <select
        value={playbackRate}
        onChange={(e) => setPlaybackRate(Number(e.target.value))}
        disabled={examLock}
        className={`text-xs font-mono-code rounded-[4px] px-2 py-1 border outline-none cursor-pointer disabled:opacity-50 ${
          darkMode
            ? 'bg-[#111827] text-[#F9FAFB] border-[#4B5563]'
            : 'bg-white text-[#111827] border-[#D1D5DB]'
        }`}
        title="Playback speed"
      >
        <option value={0.85}>0.85x</option>
        <option value={1}>1.0x</option>
        <option value={1.15}>1.15x</option>
      </select>

      <button
        type="button"
        onClick={() => setExamLock((v) => !v)}
        title={
          examLock
            ? 'Strict Exam Lock ON (no rewinding or seeking)'
            : 'Practice Mode (seeking enabled)'
        }
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] font-semibold border transition-colors cursor-pointer ${
          examLock
            ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#B91C1C]'
            : darkMode
              ? 'bg-[#111827] border-[#4B5563] text-[#D1D5DB]'
              : 'bg-white border-[#D1D5DB] text-[#374151] hover:bg-[#E5E7EB]'
        }`}
      >
        {examLock ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
        <span>{examLock ? 'Exam Lock' : 'Free Seek'}</span>
      </button>
    </div>
  )
}
