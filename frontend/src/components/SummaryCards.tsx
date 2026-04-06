interface Props {
  latest: number;
  ultimate: number;
  reserve: number;
}

function Card({ label, value }: { label: string; value: number }) {
  return (
    <div className="summary-card">
      <div>{label}</div>
      <strong>{value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
    </div>
  );
}

export function SummaryCards({ latest, ultimate, reserve }: Props) {
  return (
    <div className="summary-cards">
      <Card label="Total Latest" value={latest} />
      <Card label="Total Ultimate" value={ultimate} />
      <Card label="Total Reserve" value={reserve} />
    </div>
  );
}
