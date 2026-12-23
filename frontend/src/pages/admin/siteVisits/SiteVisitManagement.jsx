import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Modal from "../../../components/common/Modal";
import Pagination from "../../../components/common/Pagination";
import {
  getAdminSiteVisits,
  updateSiteVisitStatus,
} from "../../../services/siteVisitService";
import { formatDate } from "../../../utils/formatDate";

export default function SiteVisitManagement() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState("confirmed");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [adminRemarks, setAdminRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getAdminSiteVisits({ page })
      .then((data) => {
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    document.title = "Site Visits | Coxora Admin";
    load();
  }, [load]);

  const openModal = (visit) => {
    setEditing(visit);
    setStatus(visit.status === "requested" ? "confirmed" : visit.status);
    setPreferredDate(visit.preferredDate?.slice(0, 10) || "");
    setPreferredTime(visit.preferredTime || "");
    setAdminRemarks(visit.adminRemarks || "");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateSiteVisitStatus(editing._id, {
        status,
        preferredDate,
        preferredTime,
        adminRemarks,
      });
      toast.success("Site visit updated");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: "code",
      label: "Visit",
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-bronze">
          {row.visitCode}
        </span>
      ),
    },
    {
      key: "visitor",
      label: "Visitor",
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal">{row.visitorName}</p>
          <p className="text-xs text-neutral-500">
            {row.visitorEmail} &bull; {row.visitorMobile}
          </p>
        </div>
      ),
    },
    {
      key: "property",
      label: "Property",
      render: (row) => row.property?.title || "—",
    },
    {
      key: "schedule",
      label: "Schedule",
      render: (row) =>
        `${formatDate(row.preferredDate)} • ${row.preferredTime}`,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "action",
      label: "Manage",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => openModal(row)}>
          Update
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Site Visit Schedule
        </h1>
        <p className="text-sm text-neutral-600">
          Confirm, reschedule, complete, or cancel scheduled property walkthroughs.
        </p>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Manage Visit ${editing?.visitCode}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="cx-label">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="cx-input"
            >
              <option value="requested">Requested</option>
              <option value="confirmed">Confirmed</option>
              <option value="rescheduled">Rescheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <Input
            label="Date"
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
          />
          <Input
            label="Time Slot"
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
          />
          <div>
            <label className="cx-label">Remarks</label>
            <textarea
              rows={2}
              value={adminRemarks}
              onChange={(e) => setAdminRemarks(e.target.value)}
              className="cx-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Visit Update
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
