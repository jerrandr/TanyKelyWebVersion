import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { useGameStore } from './store/gameStore'

describe('App', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
  })

  it('affiche la création de partie', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'TanyKely',
      }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Commencer la partie' }),
    ).toBeTruthy()
  })

  it('démarre une partie locale et affiche le plateau et le lancer', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Commencer la partie' }))

    expect(
      screen.getByRole('group', { name: 'Plateau de TanyKely' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Lancer les dés' }),
    ).toBeTruthy()
    expect(screen.getAllByText('Joueur 1').length).toBeGreaterThan(0)
    expect(
      screen.getByRole('heading', { name: 'Historique de partie' }),
    ).toBeTruthy()
    expect(screen.getByText('Joueur actif')).toBeTruthy()
  })

  it('annonce les problèmes de sauvegarde de façon accessible', () => {
    useGameStore.setState({
      persistenceError: 'La sauvegarde locale est illisible.',
    })

    render(<App />)

    expect(screen.getByRole('alert').textContent).toContain(
      'La sauvegarde locale est illisible.',
    )
  })
})
