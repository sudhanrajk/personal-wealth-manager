type DashboardCardProps = {
  title: string;
  amount: string;
};

export default function DashboardCard({ title, amount }: DashboardCardProps) {
  return (
    <div
      className={`
    rounded-xl
    border-l-4
    bg-white
    p-4
    shadow-sm
    hover:shadow-lg
    transition-all
    duration-200
      `}
    >
      <h3 className="text-xl font-semibold">{title}</h3>

      <h2 className="mt-3 text-3xl font-bold justify-center">{amount}</h2>
    </div>
  );
}
