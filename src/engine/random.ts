export type RandomResult = {
  value: number
  state: number
}

export function nextRandom(state: number): RandomResult {
  let nextState = state >>> 0
  nextState ^= nextState << 13
  nextState ^= nextState >>> 17
  nextState ^= nextState << 5

  const normalizedState = nextState >>> 0

  return {
    value: normalizedState / 0x1_0000_0000,
    state: normalizedState,
  }
}

export function shuffle<T>(
  items: readonly T[],
  initialState: number,
): { items: T[]; state: number } {
  const shuffled = [...items]
  let state = initialState

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const random = nextRandom(state)
    state = random.state
    const target = Math.floor(random.value * (index + 1))
    const itemAtIndex = shuffled[index]!
    const itemAtTarget = shuffled[target]!
    shuffled[index] = itemAtTarget
    shuffled[target] = itemAtIndex
  }

  return { items: shuffled, state }
}
