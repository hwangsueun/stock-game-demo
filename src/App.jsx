import { useMemo, useState } from 'react';
import './App.css';

import roomImg from './assets/images/room.png';
import newsBtnImg from './assets/images/news-button.png';
import stockBtnImg from './assets/images/stock-button.png';
import calendarBtnImg from './assets/images/calendar-button.png';
import portfolioBtnImg from './assets/images/portfolio-button.png';
import nextArrowImg from './assets/images/next-arrow.png';

import gameData from './data/gameData.json';
import { uiButtons } from './data/uiData';

function App() {
  const [currentTurn, setCurrentTurn] = useState(1);
  const [cash, setCash] = useState(gameData.initialCash);
  const [holdings, setHoldings] = useState({});
  const [activePanel, setActivePanel] = useState(null);
  const [selectedStockName, setSelectedStockName] = useState('');
  const [tradeQuantity, setTradeQuantity] = useState(1);
  const [calendarSelectedTurn, setCalendarSelectedTurn] = useState(1);

  const currentTurnData = useMemo(() => {
    return gameData.turns.find((item) => item.turn === currentTurn);
  }, [currentTurn]);

  const currentStocks = currentTurnData?.stocks ?? [];

  const totalTurns = gameData.maxTurns;
  const isGameOver = currentTurn >= totalTurns;

  const formattedCash = useMemo(() => {
    return cash.toLocaleString('ko-KR');
  }, [cash]);

  const stockPriceMap = useMemo(() => {
    const map = {};
    currentStocks.forEach((stock) => {
      map[stock.name] = stock.price;
    });
    return map;
  }, [currentStocks]);

  const portfolioRows = useMemo(() => {
    return Object.entries(holdings).map(([name, info]) => {
      const currentPrice = stockPriceMap[name] ?? info.avgPrice;
      const currentValue = currentPrice * info.quantity;
      return {
        name,
        quantity: info.quantity,
        avgPrice: info.avgPrice,
        currentPrice,
        currentValue,
      };
    });
  }, [holdings, stockPriceMap]);

  const totalAsset = useMemo(() => {
    const stockAsset = portfolioRows.reduce((sum, item) => sum + item.currentValue, 0);
    return cash + stockAsset;
  }, [cash, portfolioRows]);

  const selectedStock = useMemo(() => {
    return currentStocks.find((stock) => stock.name === selectedStockName) ?? null;
  }, [currentStocks, selectedStockName]);

  const calendarTurnData = useMemo(() => {
    return gameData.turns.find((item) => item.turn === calendarSelectedTurn) ?? null;
  }, [calendarSelectedTurn]);

  const openPanel = (panelName) => {
    setActivePanel(panelName);

    if (panelName === 'stocks' && currentStocks.length > 0 && !selectedStockName) {
      setSelectedStockName(currentStocks[0].name);
    }
  };

  const closePanel = () => {
    setActivePanel(null);
  };

  const handleNextTurn = () => {
    if (isGameOver) return;

    const nextTurn = currentTurn + 1;
    setCurrentTurn(nextTurn);
    setCalendarSelectedTurn(nextTurn);
    setActivePanel(null);

    const nextTurnData = gameData.turns.find((item) => item.turn === nextTurn);
    if (nextTurnData?.stocks?.length > 0) {
      setSelectedStockName(nextTurnData.stocks[0].name);
    }
  };

  const handleBuy = () => {
    if (!selectedStock) return;

    const quantity = Number(tradeQuantity);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      alert('수량은 1 이상의 정수여야 합니다.');
      return;
    }

    const totalCost = selectedStock.price * quantity;
    if (cash < totalCost) {
      alert('현금이 부족합니다.');
      return;
    }

    setCash((prev) => prev - totalCost);

    setHoldings((prev) => {
      const current = prev[selectedStock.name];

      if (!current) {
        return {
          ...prev,
          [selectedStock.name]: {
            quantity,
            avgPrice: selectedStock.price,
          },
        };
      }

      const newQuantity = current.quantity + quantity;
      const newAvgPrice = Math.floor(
        (current.avgPrice * current.quantity + selectedStock.price * quantity) / newQuantity
      );

      return {
        ...prev,
        [selectedStock.name]: {
          quantity: newQuantity,
          avgPrice: newAvgPrice,
        },
      };
    });
  };

  const handleSell = () => {
    if (!selectedStock) return;

    const quantity = Number(tradeQuantity);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      alert('수량은 1 이상의 정수여야 합니다.');
      return;
    }

    const currentHolding = holdings[selectedStock.name];
    if (!currentHolding || currentHolding.quantity < quantity) {
      alert('보유 수량이 부족합니다.');
      return;
    }

    const totalRevenue = selectedStock.price * quantity;
    setCash((prev) => prev + totalRevenue);

    setHoldings((prev) => {
      const target = prev[selectedStock.name];
      const remainQuantity = target.quantity - quantity;

      if (remainQuantity === 0) {
        const next = { ...prev };
        delete next[selectedStock.name];
        return next;
      }

      return {
        ...prev,
        [selectedStock.name]: {
          ...target,
          quantity: remainQuantity,
        },
      };
    });
  };

  const renderPanelContent = () => {
    if (activePanel === 'news') {
      return (
        <div className="panel-content">
          <h2>오늘의 뉴스</h2>
          <p className="meta">
            TURN {currentTurn} · {currentTurnData.date}
          </p>
          <div className="news-card">
            <h3>{currentTurnData.news.title}</h3>
            <p>{currentTurnData.news.summary}</p>
          </div>
        </div>
      );
    }

    if (activePanel === 'calendar') {
      return (
        <div className="panel-content">
          <h2>이번 달 캘린더</h2>
          <p className="meta">지난 뉴스도 확인 가능</p>

          <div className="calendar-grid">
            {gameData.turns
              .filter((turnItem) => turnItem.turn <= currentTurn)
              .map((turnItem) => (
                <button
                  key={turnItem.turn}
                  className={
                    turnItem.turn === calendarSelectedTurn
                      ? 'calendar-day active'
                      : 'calendar-day'
                  }
                  onClick={() => setCalendarSelectedTurn(turnItem.turn)}
                >
                  <span>{turnItem.date.slice(-2)}일</span>
                  <small>TURN {turnItem.turn}</small>
                </button>
              ))}
          </div>

          {calendarTurnData && (
            <div className="calendar-news-box">
              <h3>
                {calendarTurnData.date} - {calendarTurnData.news.title}
              </h3>
              <p>{calendarTurnData.news.summary}</p>
            </div>
          )}
        </div>
      );
    }

    if (activePanel === 'stocks') {
      return (
        <div className="panel-content">
          <h2>오늘의 주가</h2>
          <p className="meta">{currentTurnData.date}</p>

          <div className="stock-list">
            {currentStocks.map((stock) => (
              <button
                key={stock.name}
                className={
                  stock.name === selectedStockName
                    ? 'stock-row selected'
                    : 'stock-row'
                }
                onClick={() => setSelectedStockName(stock.name)}
              >
                <div>
                  <strong>{stock.name}</strong>
                  <p>{stock.price.toLocaleString('ko-KR')}원</p>
                </div>
                <span className={stock.change >= 0 ? 'up' : 'down'}>
                  {stock.change >= 0 ? '+' : ''}
                  {stock.change}%
                </span>
              </button>
            ))}
          </div>

          <div className="trade-box">
            <h3>매수 / 매도</h3>
            <p>선택 종목: {selectedStock ? selectedStock.name : '-'}</p>
            <p>
              현재 가격:{' '}
              {selectedStock ? `${selectedStock.price.toLocaleString('ko-KR')}원` : '-'}
            </p>

            <input
              type="number"
              min="1"
              value={tradeQuantity}
              onChange={(e) => setTradeQuantity(e.target.value)}
              className="trade-input"
            />

            <div className="trade-buttons">
              <button className="buy-btn" onClick={handleBuy}>
                매수
              </button>
              <button className="sell-btn" onClick={handleSell}>
                매도
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (activePanel === 'portfolio') {
      return (
        <div className="panel-content">
          <h2>포트폴리오</h2>
          <p className="meta">현금 + 보유 주식 가치 합산</p>

          <div className="asset-summary">
            <div className="asset-box">
              <span>보유 현금</span>
              <strong>{cash.toLocaleString('ko-KR')}원</strong>
            </div>
            <div className="asset-box">
              <span>총자산</span>
              <strong>{totalAsset.toLocaleString('ko-KR')}원</strong>
            </div>
          </div>

          <div className="portfolio-table">
            {portfolioRows.length === 0 ? (
              <p className="empty-text">보유 종목이 없습니다.</p>
            ) : (
              portfolioRows.map((row) => (
                <div key={row.name} className="portfolio-row">
                  <div>
                    <strong>{row.name}</strong>
                    <p>
                      {row.quantity}주 / 평균단가 {row.avgPrice.toLocaleString('ko-KR')}원
                    </p>
                  </div>
                  <div className="portfolio-value">
                    <span>현재가 {row.currentPrice.toLocaleString('ko-KR')}원</span>
                    <strong>{row.currentValue.toLocaleString('ko-KR')}원</strong>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="app">
      <div className="game-screen">
        <img className="room-bg" src={roomImg} alt="방 배경" />

        <div className="status-bar">
          <div className="status-item">TURN {currentTurn} / {totalTurns}</div>
          <div className="status-item">{currentTurnData.date}</div>
          <div className="status-item">현금 {formattedCash}원</div>
        </div>

        <button
          className="image-button"
          style={{
            top: uiButtons.news.top,
            left: uiButtons.news.left,
            width: uiButtons.news.width,
          }}
          onClick={() => openPanel('news')}
        >
          <img src={newsBtnImg} alt={uiButtons.news.alt} />
        </button>

        <button
          className="image-button"
          style={{
            top: uiButtons.stock.top,
            right: uiButtons.stock.right,
            width: uiButtons.stock.width,
          }}
          onClick={() => openPanel('stocks')}
        >
          <img src={stockBtnImg} alt={uiButtons.stock.alt} />
        </button>

        <button
          className="image-button"
          style={{
            top: uiButtons.calendar.top,
            left: uiButtons.calendar.left,
            width: uiButtons.calendar.width,
          }}
          onClick={() => openPanel('calendar')}
        >
          <img src={calendarBtnImg} alt={uiButtons.calendar.alt} />
        </button>

        <button
          className="image-button"
          style={{
            top: uiButtons.portfolio.top,
            right: uiButtons.portfolio.right,
            width: uiButtons.portfolio.width,
          }}
          onClick={() => openPanel('portfolio')}
        >
          <img src={portfolioBtnImg} alt={uiButtons.portfolio.alt} />
        </button>

        <button
          className="image-button next-turn-button"
          style={{
            bottom: uiButtons.nextTurn.bottom,
            right: uiButtons.nextTurn.right,
            width: uiButtons.nextTurn.width,
          }}
          onClick={handleNextTurn}
          disabled={isGameOver}
        >
          <img src={nextArrowImg} alt={uiButtons.nextTurn.alt} />
        </button>

        {activePanel && (
          <div className="overlay" onClick={closePanel}>
            <div className="panel-modal" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={closePanel}>
                닫기
              </button>
              {renderPanelContent()}
            </div>
          </div>
        )}

        {isGameOver && (
          <div className="game-over-box">
            <h2>5턴 종료</h2>
            <p>최종 총자산: {totalAsset.toLocaleString('ko-KR')}원</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;