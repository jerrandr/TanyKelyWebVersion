import './App.css'
import { GameScreen } from './screens/GameScreen'
import { ResultsScreen } from './screens/ResultsScreen'
import { SetupScreen } from './screens/SetupScreen'
import { useGameStore } from './store/gameStore'

function App() {
  const game = useGameStore((state) => state.game)

  if (!game) {
    return <SetupScreen />
  }

  if (game.phase.type === 'finished') {
    return <ResultsScreen game={game} />
  }

  return <GameScreen />
}

export default App
