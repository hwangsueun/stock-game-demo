export function getTurnData(gameData, currentTurn) {
  return gameData.turns.find((item) => item.turn === currentTurn) || null;
}

export function isLastTurn(currentTurn, maxTurns) {
  return currentTurn >= maxTurns;
}

export function getNextTurn(currentTurn, maxTurns) {
  if (currentTurn >= maxTurns) {
    return currentTurn;
  }
  return currentTurn + 1;
}