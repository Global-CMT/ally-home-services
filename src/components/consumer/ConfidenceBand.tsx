import { formatPrice } from "@/lib/utils";

export function ConfidenceBand({
  lowCents,
  typicalLow,
  typicalHigh,
  highCents,
}: {
  lowCents: number;
  typicalLow: number;
  typicalHigh: number;
  highCents: number;
}) {
  return (
    <div className="card p-6 mb-8">
      <h2 className="font-medium text-gray-900 mb-2">Price confidence band</h2>
      <div className="flex flex-wrap items-baseline gap-4 text-sm">
        <span className="text-gray-500">Low: {formatPrice(lowCents)}</span>
        <span className="font-medium text-ally-primary">
          Typical: {formatPrice(typicalLow)} – {formatPrice(typicalHigh)}
        </span>
        <span className="text-gray-500">High: {formatPrice(highCents)}</span>
      </div>
    </div>
  );
}
