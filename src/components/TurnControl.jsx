function TurnControl({ currentTurn, maxTurns, onNextTurn, isGameOver }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>턴 진행</h2>
      </div>

      <div className="turn-box">
        <p className="turn-text">
          현재 {currentTurn}턴 / 총 {maxTurns}턴
        </p>

        <button
          className="next-turn-btn"
          onClick={onNextTurn}
          disabled={isGameOver}
        >
          {isGameOver ? '게임 종료' : '다음 턴'}
        </button>
      </div>
    </section>
  );
}

export default TurnControl;