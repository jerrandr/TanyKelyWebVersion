import { PROPERTY_GROUPS, PROPERTY_IDS, PROPERTIES } from '../data/properties'
import type { GameState, PlayerState } from './types'

export type PlayerScore = {
  playerId: string
  netWorth: number
  balance: number
  propertyCount: number
  completeGroupCount: number
}

export function calculatePlayerScore(
  state: GameState,
  playerId: string,
): PlayerScore | null {
  const player = state.players.find((candidate) => candidate.id === playerId)
  if (!player) {
    return null
  }

  let propertyValue = 0
  let buildingResaleValue = 0
  let propertyCount = 0
  const ownedGroupCounts = new Map<string, number>()

  for (const propertyId of PROPERTY_IDS) {
    const ownership = state.ownership[propertyId]
    if (ownership.ownerId !== playerId) {
      continue
    }

    const definition = PROPERTIES[propertyId]
    propertyValue += definition.purchasePrice
    buildingResaleValue +=
      (PROPERTY_GROUPS[definition.group].buildingCost * ownership.buildingLevels) /
      2
    propertyCount += 1
    ownedGroupCounts.set(
      definition.group,
      (ownedGroupCounts.get(definition.group) ?? 0) + 1,
    )
  }

  const completeGroupCount = [...ownedGroupCounts.entries()].filter(
    ([groupId, count]) =>
      PROPERTY_IDS.filter(
        (propertyId) => PROPERTIES[propertyId].group === groupId,
      ).length === count,
  ).length

  return {
    playerId,
    netWorth: player.balance + propertyValue + buildingResaleValue,
    balance: player.balance,
    propertyCount,
    completeGroupCount,
  }
}

function compareScores(left: PlayerScore, right: PlayerScore): number {
  return (
    right.netWorth - left.netWorth ||
    right.balance - left.balance ||
    right.propertyCount - left.propertyCount ||
    right.completeGroupCount - left.completeGroupCount
  )
}

export function determineWinners(
  players: readonly PlayerState[],
  state: GameState,
): string[] {
  const scores: PlayerScore[] = []
  for (const player of players) {
    if (player.isBankrupt) {
      continue
    }

    const score = calculatePlayerScore(state, player.id)
    if (score) {
      scores.push(score)
    }
  }
  scores.sort(compareScores)

  const first = scores[0]
  if (!first) {
    return []
  }

  return scores
    .filter(
      (score) =>
        score.netWorth === first.netWorth &&
        score.balance === first.balance &&
        score.propertyCount === first.propertyCount &&
        score.completeGroupCount === first.completeGroupCount,
    )
    .map((score) => score.playerId)
}
