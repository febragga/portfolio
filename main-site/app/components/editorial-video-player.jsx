'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useLocale } from '@/components/locale-provider'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const total = Math.floor(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function PlayIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7.5 5.25L18.75 12L7.5 18.75V5.25Z" />
    </svg>
  )
}

function PauseIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="0.5" />
      <rect x="13.5" y="5" width="4" height="14" rx="0.5" />
    </svg>
  )
}

function VolumeIcon({ muted, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M11 6L6.5 9.5H3.5V14.5H6.5L11 18V6Z" />
      {muted ? (
        <>
          <path d="M15.5 9.5L20.5 14.5" />
          <path d="M20.5 9.5L15.5 14.5" />
        </>
      ) : (
        <>
          <path d="M15 9.25C16.2 10.45 16.2 13.55 15 14.75" />
          <path d="M18 6.75C20.5 9.25 20.5 14.75 18 17.25" />
        </>
      )}
    </svg>
  )
}

function FullscreenIcon({ active, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true">
      {active ? (
        <>
          <path d="M9 4V9H4" />
          <path d="M15 4V9H20" />
          <path d="M9 20V15H4" />
          <path d="M15 20V15H20" />
        </>
      ) : (
        <>
          <path d="M4 9V4H9" />
          <path d="M20 9V4H15" />
          <path d="M4 15V20H9" />
          <path d="M20 15V20H15" />
        </>
      )}
    </svg>
  )
}

export default function EditorialVideoPlayer({
  src,
  poster,
  title,
  width,
  height,
  durationHint,
  onError,
}) {
  const { dictionary } = useLocale()
  const v = dictionary.video
  const common = dictionary.common
  const resolvedTitle = title || v.defaultTitle
  const containerRef = useRef(null)
  const videoRef = useRef(null)
  const hideControlsTimerRef = useRef(null)
  const scrubberId = useId()

  const [isPlaying, setIsPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(Number.isFinite(durationHint) ? durationHint : 0)
  const [bufferedEnd, setBufferedEnd] = useState(0)
  const [errorSrc, setErrorSrc] = useState(null)
  const hasError = errorSrc === src

  const pauseOtherVideos = useCallback(() => {
    const activeVideo = videoRef.current
    if (!activeVideo) return
    document.querySelectorAll('video').forEach((node) => {
      if (node !== activeVideo && !node.paused) {
        node.pause()
      }
    })
  }, [])

  const scheduleHideControls = useCallback(() => {
    window.clearTimeout(hideControlsTimerRef.current)
    setControlsVisible(true)
    hideControlsTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setControlsVisible(false)
      }
    }, 2400)
  }, [])

  const togglePlay = useCallback(async () => {
    const video = videoRef.current
    if (!video || hasError) return

    if (video.paused || video.ended) {
      pauseOtherVideos()
      try {
        await video.play()
        setHasStarted(true)
        scheduleHideControls()
      } catch {
        setIsPlaying(false)
      }
    } else {
      video.pause()
      window.clearTimeout(hideControlsTimerRef.current)
      setControlsVisible(true)
    }
  }, [hasError, pauseOtherVideos, scheduleHideControls])

  const toggleMute = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setIsMuted(video.muted)
    scheduleHideControls()
  }, [scheduleHideControls])

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current
    const video = videoRef.current
    if (!container || !video) return

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else if (container.requestFullscreen) {
        await container.requestFullscreen()
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen()
      }
    } catch {
      // Fullscreen unavailable in restricted environments
    }
  }, [])

  const handleSeek = useCallback((nextTime) => {
    const video = videoRef.current
    if (!video || !Number.isFinite(nextTime)) return
    const maxTime = Number.isFinite(video.duration) ? video.duration : duration
    const clamped = Math.min(Math.max(nextTime, 0), maxTime || 0)
    video.currentTime = clamped
    setCurrentTime(clamped)
    scheduleHideControls()
  }, [duration, scheduleHideControls])

  const handleKeyDown = (event) => {
    if (event.target instanceof HTMLInputElement) return

    if (event.key === ' ' || event.key.toLowerCase() === 'k') {
      event.preventDefault()
      event.stopPropagation()
      togglePlay()
      return
    }
    if (event.key.toLowerCase() === 'm') {
      event.preventDefault()
      event.stopPropagation()
      toggleMute()
      return
    }
    if (event.key.toLowerCase() === 'f') {
      event.preventDefault()
      event.stopPropagation()
      toggleFullscreen()
      return
    }
    if (hasStarted && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      event.stopPropagation()
      const delta = event.key === 'ArrowLeft' ? -2 : 2
      handleSeek((videoRef.current?.currentTime ?? currentTime) + delta)
    }
  }

  useEffect(() => {
    const video = videoRef.current
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    const onWebkitBeginFullscreen = () => setIsFullscreen(true)
    const onWebkitEndFullscreen = () => setIsFullscreen(false)

    document.addEventListener('fullscreenchange', onFullscreenChange)
    video?.addEventListener('webkitbeginfullscreen', onWebkitBeginFullscreen)
    video?.addEventListener('webkitendfullscreen', onWebkitEndFullscreen)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      video?.removeEventListener('webkitbeginfullscreen', onWebkitBeginFullscreen)
      video?.removeEventListener('webkitendfullscreen', onWebkitEndFullscreen)
      window.clearTimeout(hideControlsTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    return () => {
      if (video && !video.paused) video.pause()
    }
  }, [src])

  const progress = duration > 0 ? Math.min(Math.max(currentTime / duration, 0), 1) : 0
  const bufferedRatio = duration > 0 ? Math.min(Math.max(bufferedEnd / duration, 0), 1) : 0
  const isPortrait = Boolean(width && height && height > width)
  const frameStyle = width && height ? { '--video-aspect': `${width} / ${height}` } : undefined

  if (hasError) {
    return (
      <div className="atlas-media__fallback">
        <span className="technical-label technical-label--blue">{common.unavailableVideo}</span>
        <strong>{resolvedTitle}</strong>
        <a href={src} className="text-link" target="_blank" rel="noopener noreferrer">
          {common.openFile}
        </a>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`editorial-video ${isPortrait ? 'editorial-video--portrait' : ''} ${isPlaying ? 'is-playing' : ''} ${hasStarted ? 'has-started' : ''} ${controlsVisible || !isPlaying ? 'controls-visible' : ''}`}
      onMouseMove={hasStarted ? scheduleHideControls : undefined}
      onMouseLeave={() => {
        if (isPlaying) setControlsVisible(false)
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="editorial-video__viewport" style={frameStyle}>
        <video
          ref={videoRef}
          className="editorial-video__element"
          src={src}
          playsInline
          preload="metadata"
          poster={poster}
          aria-label={resolvedTitle}
          onClick={togglePlay}
          onLoadedMetadata={(event) => {
            const video = event.currentTarget
            if (Number.isFinite(video.duration)) setDuration(video.duration)
            setIsMuted(video.muted)
          }}
          onTimeUpdate={(event) => {
            const video = event.currentTarget
            setCurrentTime(video.currentTime)
            if (video.buffered.length > 0) {
              setBufferedEnd(video.buffered.end(video.buffered.length - 1))
            }
          }}
          onPlay={() => {
            setIsPlaying(true)
            setHasStarted(true)
            setIsBuffering(false)
          }}
          onPause={() => {
            setIsPlaying(false)
            setControlsVisible(true)
          }}
          onEnded={() => {
            setIsPlaying(false)
            setControlsVisible(true)
          }}
          onWaiting={() => setIsBuffering(true)}
          onCanPlay={() => setIsBuffering(false)}
          onError={() => {
            setErrorSrc(src)
            onError?.()
          }}
        >
          {v.unsupportedText}
        </video>

        {isBuffering && (
          <div className="editorial-video__buffering" role="status" aria-live="polite">
            <span className="editorial-video__spinner" aria-hidden="true" />
            <span className="visually-hidden">{v.loadingText}</span>
          </div>
        )}

        {!isPlaying && (
          <button
            type="button"
            className="editorial-video__center-play"
            onClick={togglePlay}
            aria-label={hasStarted ? `${v.resumeAriaPrefix}: ${resolvedTitle}` : `${v.playAriaPrefix}: ${resolvedTitle}`}
          >
            <span className="editorial-video__play-badge" aria-hidden="true">
              <PlayIcon size={22} />
            </span>
          </button>
        )}
      </div>

      <div
        className="editorial-video__controls"
        role="group"
        aria-label={`${v.controlsAriaPrefix}: ${resolvedTitle}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="editorial-video__btn"
          onClick={togglePlay}
          aria-label={isPlaying ? v.pauseAria : v.playAria}
        >
          {isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={16} />}
        </button>

        <span className="editorial-video__time technical-label" aria-hidden="true">
          {formatTime(currentTime)}
        </span>

        <div className="editorial-video__scrubber">
          <div className="editorial-video__track" aria-hidden="true">
            <span
              className="editorial-video__buffered"
              style={{ transform: `scaleX(${bufferedRatio})` }}
            />
            <span
              className="editorial-video__played"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
          <label htmlFor={scrubberId} className="visually-hidden">
            {v.progressLabel}
          </label>
          <input
            id={scrubberId}
            type="range"
            min={0}
            max={duration || 100}
            step={0.05}
            value={Math.min(currentTime, duration || 100)}
            onChange={(event) => handleSeek(Number(event.target.value))}
            aria-valuetext={`${formatTime(currentTime)} ${v.progressJoiner} ${formatTime(duration)}`}
          />
        </div>

        <span className="editorial-video__time editorial-video__time--total technical-label" aria-hidden="true">
          {formatTime(duration)}
        </span>

        <button
          type="button"
          className="editorial-video__btn"
          onClick={toggleMute}
          aria-label={isMuted ? v.unmuteAria : v.muteAria}
          aria-pressed={isMuted}
        >
          <VolumeIcon muted={isMuted} size={15} />
        </button>

        <button
          type="button"
          className="editorial-video__btn"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? v.exitFullscreenAria : v.fullscreenAria}
          aria-pressed={isFullscreen}
        >
          <FullscreenIcon active={isFullscreen} size={15} />
        </button>
      </div>
    </div>
  )
}
