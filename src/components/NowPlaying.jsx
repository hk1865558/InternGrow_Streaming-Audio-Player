import React from 'react'

function NowPlaying({ currentSong }) {
  if (!currentSong) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400">No song selected</p>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-6">
      <div className="relative">
        <img 
          src={currentSong.cover} 
          alt={currentSong.title}
          className="w-20 h-20 rounded-lg object-cover shadow-lg border-2 border-emerald-500/30"
        />
        <div className="absolute inset-0 rounded-lg bg-gradient-to-tr from-emerald-500/10 to-teal-500/10" />
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 
                        flex items-center justify-center text-white text-xs font-bold">
          {currentSong.id}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-lg font-semibold text-white truncate">
          {currentSong.title}
        </h3>
        <p className="text-sm text-emerald-400 truncate">{currentSong.artist}</p>
        <p className="text-xs text-gray-500">{currentSong.album}</p>
        <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-full text-xs">
          {currentSong.genre}
        </span>
      </div>
    </div>
  )
}

export default NowPlaying