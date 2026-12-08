function SummaryCard({ title, amount, type, subtitle }) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <span>{title}</span>

        <span className={`summary-icon ${type}`}>
          {type === "income" ? "↗" : "↘"}
        </span>
      </div>

      <h2>{amount}</h2>

      <p>{subtitle}</p>
    </div>
  );
}

export default SummaryCard;