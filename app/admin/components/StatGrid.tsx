export interface Stat {
  label: string;
  value: string;
  details?: string[];
}

export default function StatGrid({
  stats,
  className = "grid-cols-2 xl:grid-cols-4",
}: {
  stats: Stat[];
  className?: string;
}) {
  return (
    <dl className={`grid gap-4 ${className}`}>
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5"
        >
          <dt className="text-sm text-gray-600">{stat.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight break-words text-gray-900">
            {stat.value}
          </dd>
          {stat.details?.map((detail) => (
            <dd key={detail} className="mt-0.5 text-xs text-gray-500">
              {detail}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}
