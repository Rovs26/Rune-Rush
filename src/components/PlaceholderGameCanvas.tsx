import { useEffect, useRef } from 'react'
import { GameRuntime } from '../game'

export function PlaceholderGameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) {
      return undefined
    }

    const runtime = new GameRuntime(canvas)
    runtime.start()

    return () => {
      runtime.stop()
    }
  }, [])

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        aria-label="Rune Rush game canvas"
        className="block h-[420px] w-full rounded-[24px] border border-white/10 bg-slate-950/70 md:h-[560px]"
      />
      <div className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-rune/10" />
    </div>
  )
}
