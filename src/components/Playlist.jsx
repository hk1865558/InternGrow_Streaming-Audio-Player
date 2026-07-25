import React, { useState } from 'react'

function Playlist({ songs, currentSong, onSongSelect, onRemoveSong }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterGenre, setFilterGenre] = useState('All')

  // Get unique genres
  const genres = ['All', ...new Set(songs.map(song => song.genre))]

  const filteredSongs = songs.filter(song => {
    const matchesSearch = song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          song.artist.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGenre = filterGenre === 'All' || song.genre === filterGenre
    return matchesSearch && matchesGenre
  })

  return (
    <div className="w-full bg-[#0f1a0f] rounded-xl overflow-hidden shadow-xl border border-emerald-500/20 
                    hover:border-emerald-500/40 transition-all duration-300">
      {/* Playlist Header */}
      <div className="p-4 border-b border-emerald-500/20">
        <h3 className="text-lg font-semibold text-white mb-3">Playlist</h3>
        
        {/* Search */}
        <input
          type="text"
          placeholder="Search songs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 bg-white/5 border border-emerald-500/20 rounded-lg 
                     text-sm text-white placeholder-gray-500 focus:outline-none 
                     focus:border-emerald-500 transition-colors"
        />
        
        {/* Genre Filter - Only show once */}
        <div className="flex flex-wrap gap-2 mt-3">
          {genres.map(genre => (
            <button
              key={genre}
              onClick={() => setFilterGenre(genre)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all
                         ${filterGenre === genre 
                           ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-white shadow-lg shadow-emerald-500/30' 
                           : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Song List */}
      <div className="max-h-96 overflow-y-auto">
        {filteredSongs.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            No songs found
          </div>
        ) : (
          filteredSongs.map((song) => (
            <div
              key={song.id}
              className={`flex items-center gap-3 p-3 cursor-pointer transition-all
                         hover:bg-white/5 group
                         ${currentSong?.id === song.id ? 'bg-emerald-500/10 border-l-4 border-emerald-500' : ''}`}
              onClick={() => onSongSelect(song)}
            >
              <img 
                src={song.cover} 
                alt={song.title}
                className="w-12 h-12 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${currentSong?.id === song.id ? 'text-emerald-400' : 'text-white'}`}>
                  {song.title}
                </p>
                <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                <p className="text-xs text-gray-500 truncate">{song.album}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{song.duration}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemoveSong(song.id)
                  }}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 
                             transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Playlist