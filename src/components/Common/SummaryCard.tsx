type Props = {
    title: string;
    value: number;
}

export default function SummaryCard({
    title,
    value,
}: Props) {
    return (
        <div className="rounded-lg border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {title}
            </p>

            <h2 className="mt-2 text-3xl font-bold">
                {value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </h2>
        </div>
    );
}