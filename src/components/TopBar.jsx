function TopBar({ currentTurn, maxTurns, currentDate }) {
  return (
    <header className="top-bar">
      <div className="top-item">
        <span className="label">TURN</span>
        <span className="value">
          {currentTurn} / {maxTurns}
        </span>
      </div>

      <div className="top-item">
        <span className="label">날짜</span>
        <span className="value">{currentDate}</span>
      </div>

      <div className="top-item">
        <span className="label">현금</span>
        <span className="value">₩10,000,000</span>
      </div>

      <div className="top-item">
        <span className="label">총 자산</span>
        <span className="value">₩10,000,000</span>
      </div>
    </header>
  );
}

export default TopBar;