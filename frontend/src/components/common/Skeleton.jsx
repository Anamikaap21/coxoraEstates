export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-beige bg-white">
      <div className="cx-skeleton h-52 w-full" />
      <div className="space-y-3 p-5">
        <div className="cx-skeleton h-4 w-24 rounded" />
        <div className="cx-skeleton h-5 w-3/4 rounded" />
        <div className="cx-skeleton h-4 w-1/2 rounded" />
        <div className="flex justify-between pt-2">
          <div className="cx-skeleton h-6 w-28 rounded" />
          <div className="cx-skeleton h-9 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function Skeleton({ className = "h-4 w-full rounded" }) {
  return <div className={`cx-skeleton ${className}`} />;
}
