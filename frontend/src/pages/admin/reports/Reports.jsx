import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import toast from "react-hot-toast";
import DataTable from "../../../components/admin/DataTable";
import Button from "../../../components/common/Button";
import { downloadReportCsv, getReportData } from "../../../services/reportService";

const REPORT_TYPES = [
  { value: "properties", label: "Property Report" },
  { value: "bookings", label: "Booking Report" },
  { value: "sales", label: "Sale Transactions Report" },
  { value: "rentals", label: "Rental Report" },
  { value: "customers", label: "Customer Report" },
  { value: "enquiries", label: "Enquiry Report" },
  { value: "documents", label: "Document Verification Report" },
  { value: "site_visits", label: "Site Visit Report" },
  { value: "payments", label: "Offline Payment Report" },
];

export default function Reports() {
  const [type, setType] = useState("bookings");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const dateRangeInvalid =
    Boolean(startDate && endDate && new Date(startDate) > new Date(endDate));

  const load = useCallback(() => {
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      return;
    }
    setLoading(true);
    getReportData({
      type,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      status: status || undefined,
    })
      .then((res) => setRows(res.rows || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [type, startDate, endDate, status]);

  useEffect(() => {
    document.title = "Reports & Analytics | Coxora Admin";
    load();
  }, [load]);

  const handleExport = async () => {
    try {
      setExporting(true);
      const blob = await downloadReportCsv({
        type,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        status: status || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `coxora-${type}-report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV report downloaded");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting(false);
    }
  };

  const columns =
    rows.length > 0
      ? Object.keys(rows[0]).map((key) => ({
          key,
          label: key.replace(/([A-Z])/g, " $1"),
          render: (row) => String(row[key] ?? "—"),
        }))
      : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">
            Reports & CSV Exports
          </h1>
          <p className="text-sm text-neutral-600">
            Generate database-powered reports. Sensitive identity numbers and private file paths are excluded from exports.
          </p>
        </div>
        <Button onClick={handleExport} loading={exporting} disabled={rows.length === 0}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-beige bg-white p-4 sm:grid-cols-4">
        <div>
          <label className="cx-label">Report Module</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="cx-input"
          >
            {REPORT_TYPES.map((rt) => (
              <option key={rt.value} value={rt.value}>
                {rt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="cx-label">From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="cx-input"
          />
        </div>
        <div>
          <label className="cx-label">To Date</label>
          <input
            type="date"
            aria-invalid={dateRangeInvalid ? "true" : "false"}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={`cx-input ${dateRangeInvalid ? "border-red-500" : ""}`}
          />
          {dateRangeInvalid && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              To Date cannot be earlier than From Date.
            </p>
          )}
        </div>
        <div>
          <label className="cx-label">Status Filter (Optional)</label>
          <input
            type="text"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            placeholder="e.g. confirmed, sold"
            className="cx-input"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        rowKey={columns[0]?.key || "_id"}
      />
    </div>
  );
}
