import { useEffect, useRef, useState } from 'react'
import { Headphones, Lock, Pause, Play, RotateCcw, Unlock, Volume2 } from 'lucide-react'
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
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [examLock, setExamLock] = useState(false)

  // Reset when switching parts
  useEffect(() => {
    setTrackIndex(0)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
  }, [tracks])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate
    }
  }, [playbackRate, trackIndex])

  const currentSrc = tracks[trackIndex]

  const togglePlay = () => {
    const el = audioRef.current
    if (!el || !currentSrc) return
    if (isPlaying) {
      el.pause()
      setIsPlaying(false)
    } else {
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    }
  }

  const handleEnded = () => {
    if (trackIndex < tracks.length - 1) {
      setTrackIndex((i) => i + 1)
      setTimeout(() => {
        audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
      }, 150)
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
        className={`px-4 py-2.5 border-b text-xs flex items-center gap-2 ${
          darkMode
            ? 'bg-slate-900 border-slate-800 text-slate-400'
            : 'bg-slate-50 border-slate-200 text-slate-500'
        }`}
      >
        <Headphones className="h-4 w-4" />
        <span>No audio track attached to this sample part.</span>
      </div>
    )
  }

  return (
    <div
      className={`shrink-0 px-4 py-2.5 border-b flex flex-wrap items-center gap-3 ${
        darkMode
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-slate-900 text-white border-slate-800'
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
        className="h-9 w-9 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        title={isPlaying ? 'Pause audio' : 'Play audio'}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
      </button>

      {!examLock && (
        <button
          type="button"
          onClick={() => {
            if (!audioRef.current) return
            audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10)
          }}
          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Rewind 10 seconds"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      )}

      <div className="flex-1 min-w-[180px] flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span className="font-medium flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5 text-blue-400" />
            {partLabel}
            {tracks.length > 1 && (
              <span className="text-slate-400">
                · Track {trackIndex + 1}/{tracks.length}
              </span>
            )}
          </span>
          <span className="font-mono-code">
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
          disabled={examLock}
          className="w-full h-1.5 accent-blue-500 cursor-pointer disabled:cursor-not-allowed"
        />
      </div>

      {/* Track selector when a part has multiple audio files */}
      {tracks.length > 1 && !examLock && (
        <div className="flex items-center gap-1">
          {tracks.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setTrackIndex(idx)
                setIsPlaying(false)
              }}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                idx === trackIndex
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Part {idx + 1}
            </button>
          ))}
        </div>
      )}

      {/* Speed selector */}
      <select
        value={playbackRate}
        onChange={(e) => setPlaybackRate(Number(e.target.value))}
        disabled={examLock}
        className="bg-slate-800 text-slate-200 text-xs rounded-lg px-2 py-1 border border-slate-700 outline-none cursor-pointer disabled:opacity-50"
        title="Playback speed"
      >
        <option value={0.85}>0.85x</option>
        <option value={1}>1.0x</option>
        <option value={1.15}>1.15x</option>
      </select>

      {/* Real-exam audio lock */}
      <button
        type="button"
        onClick={() => setExamLock((v) => !v)}
        title={
          examLock
            ? 'Strict Exam Lock ON (no rewinding/seeking)'
            : 'Practice Mode (seeking enabled)'
        }
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
          examLock
            ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
        }`}
      >
        {examLock ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
        <span>{examLock ? 'Exam Lock' : 'Free Seek'}</span>
      </button>
    </div>
  )
}
