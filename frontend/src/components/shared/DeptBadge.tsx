const COLORS: Record<string, string> = {
  MEDICAL: "bg-green-100 text-green-800",
  UTILITY: "bg-blue-100 text-blue-800",
  RESTAURANT: "bg-orange-100 text-orange-800",
};
const LABELS: Record<string, string> = { MEDICAL: "Medical", UTILITY: "Grocery", RESTAURANT: "Restaurant" };

export default function DeptBadge({ type }: { type: string }) {
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${COLORS[type] || "bg-gray-100 text-gray-700"}`}>
      {LABELS[type] || type}
    </span>
  );
}
