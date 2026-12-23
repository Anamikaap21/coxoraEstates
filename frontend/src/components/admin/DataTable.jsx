import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Records will appear here once created.",
  rowKey = "_id",
}) {
  if (loading) {
    return <Loader label="Loading records..." />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-beige bg-white shadow-sm">
      <table className="min-w-full divide-y divide-beige text-left text-sm">
        <thead className="bg-ivory">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-bronze"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-beige/70">
          {data.map((row, idx) => (
            <tr
              key={row[rowKey] || idx}
              className="transition hover:bg-ivory/50"
            >
              {columns.map((col) => (
                <td key={col.key} className="whitespace-nowrap px-4 py-3.5 text-charcoal">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
