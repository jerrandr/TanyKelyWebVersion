import { Pawn } from '../components/Pawn'
import { formatMoney } from '../components/formatMoney'
import { calculatePlayerScore } from '../engine'
import type { GameState } from '../engine'
import { useGameStore } from '../store/gameStore'

type ResultsScreenProps = {
  game: GameState
}

export function ResultsScreen({ game }: ResultsScreenProps) {
  const resetGame = useGameStore((state) => state.resetGame)
  const pawns = useGameStore((state) => state.pawns)
  const finishedPhase = game.phase
  if (finishedPhase.type !== 'finished') {
    return null
  }

  const winners = game.players.filter((player) =>
    finishedPhase.winnerIds.includes(player.id),
  )
  const standing = game.players.filter((player) => !player.isBankrupt)

  return (
    <main className="results-page">
      <header className="brand-lockup">
        <span className="brand-mark" aria-hidden="true">
          TK
        </span>
        <div>
          <p className="eyebrow">Partie terminée</p>
          <h1>TanyKely</h1>
        </div>
      </header>

      <section className="results-card" aria-labelledby="results-title">
        <p className="section-kicker">
          {finishedPhase.reason === 'last-player-standing'
            ? 'Dernier joueur solvable'
            : 'Après 20 tours complets'}
        </p>
        <h2 id="results-title">
          {winners.length > 1 ? 'Victoire partagée' : 'Félicitations'}
        </h2>
        <div className="winner-list">
          {winners.map((player) => (
            <p className="winner" key={player.id}>
              {player.name}
            </p>
          ))}
        </div>

        <h3>Patrimoine final</h3>
        <ol className="score-list">
          {standing.map((player) => {
            const score = calculatePlayerScore(game, player.id)
            return (
              <li key={player.id}>
                <Pawn
                  shape={pawns[player.id] ?? 'circle'}
                />
                <span>{player.name}</span>
                <strong>
                  {score ? formatMoney(score.netWorth) : formatMoney(0)}
                </strong>
              </li>
            )
          })}
        </ol>

        {game.players.some((player) => player.isBankrupt) && (
          <p className="muted-copy">
            {game.players
              .filter((player) => player.isBankrupt)
              .map((player) => player.name)
              .join(', ')}{' '}
            {game.players.filter((player) => player.isBankrupt).length > 1
              ? 'ont fait faillite.'
              : 'a fait faillite.'}
          </p>
        )}

        <button
          className="button button--primary start-game"
          onClick={resetGame}
          type="button"
        >
          Créer une nouvelle partie
        </button>
      </section>
    </main>
  )
}
