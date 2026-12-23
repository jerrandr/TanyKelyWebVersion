import './App.css'
import { GameScreen } from './screens/GameScreen'
import { ResultsScreen } from './screens/ResultsScreen'
import { SetupScreen } from './screens/SetupScreen'
import { useGameStore } from './store/gameStore'

function App() {
  const game = useGameStore((state) => state.game)
  const persistenceError = useGameStore((state) => state.persistenceError)

  return (
    <>
      {persistenceError && (
        <div className="persistence-notice" role="alert">
          {persistenceError}
        </div>
      )}
      {!game ? (
        <SetupScreen />
      ) : game.phase.type === 'finished' ? (
        <ResultsScreen game={game} />
      ) : (
        <GameScreen />
      )}
    </>
  )
}

export default App
