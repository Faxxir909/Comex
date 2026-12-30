export type DashboardStatistic = {
  label: string;
  value: string | number;
};

type DashboardStatsProps = { items: DashboardStatistic[] };

export function DashboardStats({ items }: DashboardStatsProps) {
  return (
    <div className="stats">
      {items.map((item) => (
        <article key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </article>
      ))}
    </div>
  );
}
