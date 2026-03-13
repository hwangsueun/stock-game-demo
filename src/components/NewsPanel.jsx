function NewsPanel({ headline, summary }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>시장 뉴스</h2>
      </div>

      <div className="news-box">
        <span className="news-badge">TURN NEWS</span>
        <h3>{headline}</h3>
        <p>{summary}</p>
      </div>
    </section>
  );
}

export default NewsPanel;