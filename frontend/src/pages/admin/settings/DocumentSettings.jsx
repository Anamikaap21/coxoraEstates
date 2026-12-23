import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Modal from "../../../components/common/Modal";
import {
  deleteRequirement,
  getDocumentRequirements,
  upsertRequirement,
} from "../../../services/documentService";
import { DOCUMENT_TYPE_LABELS } from "../../../utils/constants";

export default function DocumentSettings() {
  const [requirements, setRequirements] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    transactionType: "buy",
    documentType: "identity_proof",
    label: "",
    description: "",
    maxFileSizeMb: 10,
    isRequired: true,
  });

  const load = useCallback(() => {
    getDocumentRequirements().then(setRequirements).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await upsertRequirement(null, form);
      toast.success("Document requirement saved");
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    await deleteRequirement(id);
    toast.success("Requirement deleted");
    load();
  };

  return (
    <div className="space-y-4 rounded-2xl border border-beige bg-white p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold text-charcoal">
            Configurable Document Requirements
          </h2>
          <p className="text-xs text-neutral-500">
            Configure required or optional documents for Buy, Rent, and Sell workflows.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Rule
        </Button>
      </div>

      <div className="space-y-2.5">
        {requirements.map((req) => (
          <div
            key={req._id}
            className="flex items-center justify-between rounded-xl border border-beige bg-ivory/60 p-3 text-sm"
          >
            <div>
              <span className="mr-2 rounded bg-charcoal px-2 py-0.5 text-[10px] font-bold uppercase text-gold-light">
                {req.transactionType}
              </span>
              <strong>{req.label}</strong>
              <span className="ml-2 text-xs text-neutral-500">
                ({req.isRequired ? "Required" : "Optional"} &bull; Max{" "}
                {req.maxFileSizeMb || 10} MB)
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(req._id)}
              className="rounded p-1.5 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Document Requirement"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="cx-label">Transaction Type</label>
              <select
                value={form.transactionType}
                onChange={(e) =>
                  setForm({ ...form, transactionType: e.target.value })
                }
                className="cx-input"
              >
                <option value="buy">Buy</option>
                <option value="rent">Rent</option>
                <option value="sell">Sell</option>
              </select>
            </div>
            <div>
              <label className="cx-label">Document Type</label>
              <select
                value={form.documentType}
                onChange={(e) =>
                  setForm({ ...form, documentType: e.target.value })
                }
                className="cx-input"
              >
                {Object.entries(DOCUMENT_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Input
            label="Display Label"
            required
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Description / Guidance"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <Input
              label="Max File Size (MB)"
              type="number"
              min={1}
              max={20}
              value={form.maxFileSizeMb}
              onChange={(e) =>
                setForm({ ...form, maxFileSizeMb: Number(e.target.value) || 10 })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isRequired}
              onChange={(e) =>
                setForm({ ...form, isRequired: e.target.checked })
              }
              className="h-4 w-4 accent-gold"
            />
            Mandatory for this workflow
          </label>
          <Button type="submit">Save Requirement</Button>
        </form>
      </Modal>
    </div>
  );
}
