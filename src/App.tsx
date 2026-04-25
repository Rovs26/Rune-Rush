import { useState } from 'react'
import { GameScreen } from './components/GameScreen'
import { LandingScreen } from './components/LandingScreen'

export default function App() {
  const [isGameStarted, setIsGameStarted] = useState(false)

  return (
    <div className="min-h-screen bg-void text-mist">
      {isGameStarted ? (
        <GameScreen onExit={() => setIsGameStarted(false)} />
      ) : (
        <LandingScreen onStart={() => setIsGameStarted(true)} />
      )}
    </div>
  )
}
