import React, { useState, useRef, useEffect, useCallback } from 'react'
import AudioVisualizer from './AudioVisualizer'
import PlayerControls from './PlayerControls'
import Playlist from './Playlist'
import NowPlaying from './NowPlaying'
import { songs as initialSongs } from '../data/songs'

function AudioPlayer() {
  const [songs, setSongs] = useState(initialSongs)
  const [currentSongIndex, setCurrentSongIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isShuffled, setIsShuffled] = useState(false)
  const [isRepeated, setIsRepeated] = useState(false)
  const [shuffledSongs, setShuffledSongs] = useState([])
  const [error, setError] = useState(null)
  
  const audioRef = useRef(null)
  const currentSong = songs[currentSongIndex]

  // Volume control
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  // Shuffle logic
  useEffect(() => {
    if (isShuffled) {
      const shuffled = [...songs].sort(() => Math.random() - 0.5)
      setShuffledSongs(shuffled)
    }
  }, [isShuffled, songs])

  // Cleanup on unmount - completely reset audio
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        audioRef.current.load()
      }
    }
  }, [])

  // When song changes, reset and load new one
  useEffect(() => {
    if (audioRef.current && currentSong) {
      setIsLoading(true)
      setCurrentTime(0)
      setDuration(0)
      setError(null)
      
      // Load the new song
      audioRef.current.load()
      
      // If was playing, auto-play
      if (isPlaying) {
        audioRef.current.play()
          .then(() => {
            setIsLoading(false)
          })
          .catch((err) => {
            console.error('Auto-play error:', err)
            setIsLoading(false)
            setError(`Cannot play: ${currentSong.title}`)
          })
      } else {
        setIsLoading(false)
      }
    }
  }, [currentSongIndex, currentSong])

  const handlePlayPause = useCallback(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      } else {
        setIsLoading(true)
        setError(null)
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true)
            setIsLoading(false)
          })
          .catch((error) => {
            console.error('Playback error:', error)
            setError(`Unable to play: ${currentSong?.title || 'Unknown'}`)
            setIsLoading(false)
          })
      }
    }
  }, [isPlaying, currentSong])

  const handleNext = useCallback(() => {
    setError(null)
    let nextIndex
    if (isShuffled && shuffledSongs.length > 0) {
      const currentShuffledIndex = shuffledSongs.findIndex(s => s.id === currentSong.id)
      nextIndex = (currentShuffledIndex + 1) % shuffledSongs.length
      const nextSong = shuffledSongs[nextIndex]
      const originalIndex = songs.findIndex(s => s.id === nextSong.id)
      setCurrentSongIndex(originalIndex >= 0 ? originalIndex : 0)
    } else {
      nextIndex = (currentSongIndex + 1) % songs.length
      setCurrentSongIndex(nextIndex)
    }
  }, [currentSong, isShuffled, shuffledSongs, songs, currentSongIndex])

  const handlePrevious = useCallback(() => {
    setError(null)
    let prevIndex
    if (isShuffled && shuffledSongs.length > 0) {
      const currentShuffledIndex = shuffledSongs.findIndex(s => s.id === currentSong.id)
      prevIndex = (currentShuffledIndex - 1 + shuffledSongs.length) % shuffledSongs.length
      const prevSong = shuffledSongs[prevIndex]
      const originalIndex = songs.findIndex(s => s.id === prevSong.id)
      setCurrentSongIndex(originalIndex >= 0 ? originalIndex : 0)
    } else {
      prevIndex = (currentSongIndex - 1 + songs.length) % songs.length
      setCurrentSongIndex(prevIndex)
    }
  }, [currentSong, isShuffled, shuffledSongs, songs, currentSongIndex])

  const handleSongSelect = useCallback((song) => {
    setError(null)
    const index = songs.findIndex(s => s.id === song.id)
    if (index >= 0 && index !== currentSongIndex) {
      // Pause current
      if (audioRef.current) {
        audioRef.current.pause()
      }
      setIsPlaying(false)
      setCurrentSongIndex(index)
    }
  }, [songs, currentSongIndex])

  const handleRemoveSong = useCallback((songId) => {
    const newSongs = songs.filter(s => s.id !== songId)
    setSongs(newSongs)
    if (currentSong?.id === songId) {
      setCurrentSongIndex(0)
    }
  }, [songs, currentSong])

  const handleSeek = useCallback((time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time
      setCurrentTime(time)
    }
  }, [])

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration)
      }
    }
  }, [])

  const handleEnded = useCallback(() => {
    if (isRepeated) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play().catch(() => {})
      }
    } else {
      handleNext()
    }
  }, [isRepeated, handleNext])

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current) {
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration)
      }
      setIsLoading(false)
      setError(null)
    }
  }, [])

  const handleCanPlay = useCallback(() => {
    setIsLoading(false)
    setError(null)
  }, [])

  const handleError = useCallback(() => {
    setIsLoading(false)
    setError(`Cannot load: ${currentSong?.title || 'Unknown'}`)
  }, [currentSong])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0f0a] via-[#0f1a0f] to-[#0a0f0a] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 
                       bg-clip-text text-transparent">
          Audio Player
        </h1>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#0f1a0f] p-6 rounded-xl shadow-xl border border-emerald-500/20 
                          hover:border-emerald-500/40 transition-all duration-300">
              <NowPlaying currentSong={currentSong} />
            </div>

            {/* Audio Visualizer - Only render when audio exists and is loaded */}
            {audioRef.current && currentSong && (
              <AudioVisualizer 
                audioElement={audioRef.current} 
                isPlaying={isPlaying} 
              />
            )}

            <div className="bg-[#0f1a0f] p-6 rounded-xl shadow-xl border border-emerald-500/20 
                          hover:border-emerald-500/40 transition-all duration-300">
              <PlayerControls
                isPlaying={isPlaying}
                isLoading={isLoading}
                onPlayPause={handlePlayPause}
                onNext={handleNext}
                onPrevious={handlePrevious}
                volume={volume}
                onVolumeChange={setVolume}
                currentTime={currentTime}
                duration={duration}
                onSeek={handleSeek}
                isShuffled={isShuffled}
                isRepeated={isRepeated}
                onToggleShuffle={() => setIsShuffled(!isShuffled)}
                onToggleRepeat={() => setIsRepeated(!isRepeated)}
                error={error}
              />
            </div>
          </div>

          <div className="lg:col-span-1">
            <Playlist
              songs={songs}
              currentSong={currentSong}
              onSongSelect={handleSongSelect}
              onRemoveSong={handleRemoveSong}
            />
          </div>
        </div>

        <audio
          ref={audioRef}
          src={currentSong?.audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          onLoadedMetadata={handleLoadedMetadata}
          onCanPlay={handleCanPlay}
          onError={handleError}
          preload="auto"
        />
      </div>
    </div>
  )
}

export default AudioPlayer