import { useState } from 'react'
import type { FormEvent } from 'react'
import { PAWN_OPTIONS } from '../data/pawns'
import type { PawnShape } from '../data/pawns'
import { useGameStore } from '../store/gameStore'
import type { PlayerSetup } from '../store/gameStore'
import { Pawn } from '../components/Pawn'

function nextPlayerId(players: readonly PlayerSetup[]): string {
  let number = players.length + 1
  while (players.some((player) => player.id === `player-${number}`)) {
    number += 1
  }
  return `player-${number}`
}

function isPawnShape(value: string): value is PawnShape {
  return PAWN_OPTIONS.some((option) => option.shape === value)
}

export function SetupScreen() {
  const startGame = useGameStore((state) => state.startGame)
  const error = useGameStore((state) => state.error)
  const [players, setPlayers] = useState<PlayerSetup[]>([
    { id: 'player-1', name: 'Joueur 1', pawn: 'circle' },
    { id: 'player-2', name: 'Joueur 2', pawn: 'triangle' },
  ])

  function updatePlayer(
    playerId: string,
    updates: Partial<Pick<PlayerSetup, 'name' | 'pawn'>>,
  ) {
    setPlayers((currentPlayers) =>
      currentPlayers.map((player) =>
        player.id === playerId ? { ...player, ...updates } : player,
      ),
    )
  }

  function addPlayer() {
    if (players.length >= 4) {
      return
    }

    const availablePawn = PAWN_OPTIONS.find(
      (option) => !players.some((player) => player.pawn === option.shape),
    )
    if (!availablePawn) {
      return
    }

    setPlayers((currentPlayers) => [
      ...currentPlayers,
      {
        id: nextPlayerId(currentPlayers),
        name: `Joueur ${currentPlayers.length + 1}`,
        pawn: availablePawn.shape,
      },
    ])
  }

  function removePlayer(playerId: string) {
    setPlayers((currentPlayers) =>
      currentPlayers.length > 2
        ? currentPlayers.filter((player) => player.id !== playerId)
        : currentPlayers,
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startGame(players)
  }

  return (
    <main className="setup-page">
      <header className="brand-lockup">
        <span className="brand-mark" aria-hidden="true">
          TK
        </span>
        <div>
          <p className="eyebrow">Jeu de plateau malgache</p>
          <h1>TanyKely</h1>
        </div>
      </header>

      <section className="setup-card" aria-labelledby="setup-title">
        <p className="section-kicker">Une partie, un même appareil</p>
        <h2 id="setup-title">Qui joue aujourd’hui ?</h2>
        <p className="muted-copy">
          Choisissez 2 à 4 joueurs et un pion différent pour chacun.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="player-setup-list">
            {players.map((player, index) => (
              <fieldset className="player-setup" key={player.id}>
                <legend>Joueur {index + 1}</legend>
                <label htmlFor={`${player.id}-name`}>Nom du joueur</label>
                <input
                  autoComplete="off"
                  id={`${player.id}-name`}
                  maxLength={24}
                  onChange={(event) =>
                    updatePlayer(player.id, { name: event.currentTarget.value })
                  }
                  required
                  value={player.name}
                />
                <label htmlFor={`${player.id}-pawn`}>Pion</label>
                <div className="pawn-select-wrap">
                  <Pawn shape={player.pawn} />
                  <select
                    id={`${player.id}-pawn`}
                    onChange={(event) => {
                      const shape = event.currentTarget.value
                      if (isPawnShape(shape)) {
                        updatePlayer(player.id, { pawn: shape })
                      }
                    }}
                    value={player.pawn}
                  >
                    {PAWN_OPTIONS.filter(
                      (option) =>
                        option.shape === player.pawn ||
                        !players.some(
                          (other) =>
                            other.id !== player.id &&
                            other.pawn === option.shape,
                        ),
                    ).map((option) => (
                      <option key={option.shape} value={option.shape}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </div>
                {players.length > 2 && (
                  <button
                    className="text-button remove-player"
                    onClick={() => removePlayer(player.id)}
                    type="button"
                  >
                    Retirer
                  </button>
                )}
              </fieldset>
            ))}
          </div>

          {players.length < 4 && (
            <button
              className="button button--secondary add-player"
              onClick={addPlayer}
              type="button"
            >
              + Ajouter un joueur
            </button>
          )}

          {error && (
            <p className="error-message" role="alert">
              {error.message}
            </p>
          )}

          <button className="button button--primary start-game" type="submit">
            Commencer la partie
          </button>
        </form>
      </section>
      <p className="setup-footnote">
        Partie locale · 2–4 joueurs · Les règles sont gérées par le moteur
      </p>
    </main>
  )
}
