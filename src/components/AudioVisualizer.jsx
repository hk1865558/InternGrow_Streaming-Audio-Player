import React, { useRef, useEffect } from 'react'

function AudioVisualizer({ audioElement, isPlaying }) {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const analyserRef = useRef(null)
  const dataArrayRef = useRef(null)
  const sourceRef = useRef(null)
  const audioContextRef = useRef(null)
  const isConnectedRef = useRef(false)

  // Cleanup function - completely disconnects everything
  const cleanup = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    
    if (sourceRef.current) {
      try {
        sourceRef.current.disconnect()
      } catch (e) {
        // Ignore disconnect errors
      }
      sourceRef.current = null
    }
    
    if (audioContextRef.current) {
      try {
        if (audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close()
        }
      } catch (e) {
        // Ignore close errors
      }
      audioContextRef.current = null
    }
    
    analyserRef.current = null
    dataArrayRef.current = null
    isConnectedRef.current = false
  }

  // Setup audio context
  const setupAudio = () => {
    if (!audioElement) return false
    if (isConnectedRef.current) {
      // Already connected, just return
      return true
    }

    try {
      // Clean up any existing connections first
      cleanup()

      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      audioContextRef.current = audioContext

      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      analyserRef.current = analyser
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount)

      const source = audioContext.createMediaElementSource(audioElement)
      sourceRef.current = source
      source.connect(analyser)
      analyser.connect(audioContext.destination)
      
      isConnectedRef.current = true
      return true
    } catch (error) {
      console.error('Failed to setup audio visualizer:', error)
      return false
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')

    const resizeCanvas = () => {
      const container = canvas.parentElement
      canvas.width = container?.clientWidth || window.innerWidth - 40
      canvas.height = 200
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // RoundRect polyfill
    if (!CanvasRenderingContext2D.prototype.roundRect) {
      CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        if (r > w/2) r = w/2
        if (r > h/2) r = h/2
        this.moveTo(x + r, y)
        this.arcTo(x + w, y, x + w, y + h, r)
        this.arcTo(x + w, y + h, x, y + h, r)
        this.arcTo(x, y + h, x, y, r)
        this.arcTo(x, y, x + w, y, r)
        return this
      }
    }

    // Draw function
    const draw = () => {
      if (!analyserRef.current || !canvas) {
        animationRef.current = requestAnimationFrame(draw)
        return
      }

      try {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current)
        
        const width = canvas.width
        const height = canvas.height
        const dataArray = dataArrayRef.current
        const barWidth = (width / dataArray.length) * 2.5
        
        ctx.clearRect(0, 0, width, height)
        
        const gradient = ctx.createLinearGradient(0, 0, width, 0)
        gradient.addColorStop(0, '#10b981')
        gradient.addColorStop(0.5, '#14b8a6')
        gradient.addColorStop(1, '#34d399')
        
        for (let i = 0; i < dataArray.length; i++) {
          const value = dataArray[i]
          const barHeight = (value / 255) * height * 0.8
          
          const x = i * barWidth + (barWidth / 2)
          const y = height - barHeight
          
          ctx.shadowColor = 'rgba(16, 185, 129, 0.3)'
          ctx.shadowBlur = 15
          
          const barGradient = ctx.createLinearGradient(0, y, 0, height)
          barGradient.addColorStop(0, gradient)
          barGradient.addColorStop(1, 'rgba(16, 185, 129, 0.1)')
          
          ctx.fillStyle = barGradient
          ctx.beginPath()
          ctx.roundRect(x, y, barWidth - 2, barHeight, 4)
          ctx.fill()
        }
      } catch (e) {
        // Silent error handling
      }
      
      animationRef.current = requestAnimationFrame(draw)
    }

    // Draw static bars when paused
    const drawStatic = () => {
      const width = canvas.width
      const height = canvas.height
      const barWidth = (width / 64) * 2.5
      
      ctx.clearRect(0, 0, width, height)
      
      for (let i = 0; i < 64; i++) {
        const value = Math.random() * 50 + 20
        const barHeight = (value / 255) * height * 0.5
        const x = i * barWidth + (barWidth / 2)
        
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)'
        ctx.beginPath()
        ctx.roundRect(x, height - barHeight, barWidth - 2, barHeight, 4)
        ctx.fill()
      }
    }

    // Main logic
    if (isPlaying) {
      const connected = setupAudio()
      if (connected && audioContextRef.current) {
        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume()
        }
        draw()
      } else {
        drawStatic()
      }
    } else {
      // Cancel animation when paused
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = null
      }
      drawStatic()
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = null
      }
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [audioElement, isPlaying])

  // Cleanup on unmount - this runs once when component is destroyed
  useEffect(() => {
    return () => {
      cleanup()
    }
  }, [])

  return (
    <div className="w-full bg-[#0a0f0a] rounded-xl overflow-hidden border border-emerald-500/20">
      <canvas 
        ref={canvasRef} 
        className="w-full h-[200px] bg-gradient-to-b from-[#0a0f0a] to-[#0f1a0f]"
      />
    </div>
  )
}

export default AudioVisualizer