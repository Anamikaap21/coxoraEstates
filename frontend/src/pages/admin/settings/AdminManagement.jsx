import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Modal from "../../../components/common/Modal";
import useAdminAuth from "../../../hooks/useAdminAuth";
import {
  createAdmin,
  getAdmins,
  toggleAdminStatus,
} from "../../../services/customerService";
import { formatDate } from "../../../utils/formatDate";
import { extractFieldErrors } from "../../../utils/validation";
import { createAdminAccountSchema } from "../../../validations/adminSchemas";

export default function AdminManagement() {
  const { user } = useAdminAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    role: "admin",
  });

  const load = useCallback(() => {
    setLoading(true);
    getAdmins()
      .then(setAdmins)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    document.title = "Admin Management | Coxora Admin";
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const parsed = createAdminAccountSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "fullName";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      setSaving(true);
      setFieldErrors({});
      await createAdmin(parsed.data);
      toast.success("Administrator account created");
      setModalOpen(false);
      setForm({
        fullName: "",
        email: "",
        mobile: "",
        password: "",
        role: "admin",
      });
      load();
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (admin) => {
    try {
      await toggleAdminStatus(admin._id, !admin.isActive);
      toast.success("Administrator status updated");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const columns = [
    {
      key: "name",
      label: "Administrator",
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal">{row.fullName}</p>
          <p className="text-xs text-neutral-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <span className="uppercase text-xs font-semibold text-bronze">
          {row.role.replace("_", " ")}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <StatusBadge status={row.isActive ? "active" : "closed"} />
      ),
    },
    {
      key: "created",
      label: "Created",
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: "action",
      label: "Manage",
      render: (row) =>
        row._id !== user?._id ? (
          <Button
            size="sm"
            variant={row.isActive ? "danger" : "outline"}
            onClick={() => handleToggle(row)}
          >
            {row.isActive ? "Deactivate" : "Activate"}
          </Button>
        ) : (
          <span className="text-xs text-neutral-400">Current Session</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">
            Administrator Management
          </h1>
          <p className="text-sm text-neutral-600">
            Create authorized staff administrators and manage account access. Public admin signup is disabled.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Administrator
        </Button>
      </div>

      <DataTable columns={columns} data={admins} loading={loading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFieldErrors({});
        }}
        title="Create Administrator Account"
      >
        <form onSubmit={handleCreate} noValidate className="space-y-4">
          <Input
            label="Full Name"
            required
            value={form.fullName}
            error={fieldErrors.fullName}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, fullName: "" }));
              setForm({ ...form, fullName: e.target.value });
            }}
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={form.email}
            error={fieldErrors.email}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, email: "" }));
              setForm({ ...form, email: e.target.value });
            }}
          />
          <Input
            label="Mobile Number"
            type="tel"
            inputMode="tel"
            required
            placeholder="+91 9876543210"
            value={form.mobile}
            error={fieldErrors.mobile}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, mobile: "" }));
              setForm({ ...form, mobile: e.target.value });
            }}
          />
          <Input
            label="Password (Min 6 characters, mixed case + number + symbol)"
            type="password"
            required
            value={form.password}
            error={fieldErrors.password}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, password: "" }));
              setForm({ ...form, password: e.target.value });
            }}
          />
          <div>
            <label className="cx-label">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="cx-input"
            >
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <Button type="submit" loading={saving} className="w-full">
            Create Administrator
          </Button>
        </form>
      </Modal>
    </div>
  );
}
