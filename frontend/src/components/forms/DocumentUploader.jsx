import { useRef, useState } from "react";
import { FileUp, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { uploadDocument } from "../../services/documentService";
import { DOCUMENT_TYPE_LABELS } from "../../utils/constants";
import {
  extractFieldErrors,
  focusFirstInvalidField,
  isValidAadhaar,
  PAN_REGEX,
} from "../../utils/validation";
import Button from "../common/Button";
import Input from "../common/Input";

const ALLOWED_DOC_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
const MAX_DOC_BYTES = 10 * 1024 * 1024;

export default function DocumentUploader({
  bookingId = null,
  sellRequestId = null,
  onUploaded,
  defaultType = "identity_proof",
}) {
  const formRef = useRef(null);
  const fileInputRef = useRef(null);
  const [documentType, setDocumentType] = useState(defaultType);
  const [title, setTitle] = useState("");
  const [identifierNumber, setIdentifierNumber] = useState("");
  const [file, setFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateFile = (selectedFile) => {
    if (!selectedFile) return "Please attach a PDF, JPG, or PNG file.";
    if (!ALLOWED_DOC_TYPES.includes(selectedFile.type)) {
      return "Unsupported format. Only PDF, JPG, JPEG, and PNG files are allowed.";
    }
    if (selectedFile.size > MAX_DOC_BYTES) {
      return "File exceeds the 10 MB maximum size limit.";
    }
    return "";
  };

  const validateAll = () => {
    const errs = {};
    const trimmedTitle = title.trim();
    if (trimmedTitle && trimmedTitle.length < 2) {
      errs.title = "Document label must be at least 2 characters.";
    }
    const idVal = identifierNumber.trim().toUpperCase();
    if (idVal) {
      const compact = idVal.replace(/[\s-]/g, "");
      if (/^[0-9]{12}$/.test(compact) && !isValidAadhaar(compact)) {
        errs.identifierNumber = "Please enter a valid 12-digit Aadhaar number.";
      } else if (/^[A-Z0-9]{10}$/.test(compact) && !PAN_REGEX.test(compact) && !/^[A-Z0-9-]{4,30}$/.test(idVal)) {
        errs.identifierNumber = "Please enter a valid PAN or reference ID.";
      } else if (!PAN_REGEX.test(compact) && !/^[0-9]{12}$/.test(compact) && !/^[A-Z0-9-]{4,30}$/.test(idVal)) {
        errs.identifierNumber = "Reference must be 4–30 alphanumeric characters or valid PAN/Aadhaar.";
      }
    }
    const fileErr = validateFile(file);
    if (fileErr) errs.file = fileErr;
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateAll();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setTimeout(() => focusFirstInvalidField(formRef.current), 0);
      return;
    }

    const formData = new FormData();
    formData.append("document", file);
    formData.append("documentType", documentType);
    formData.append(
      "title",
      title.trim() || DOCUMENT_TYPE_LABELS[documentType] || "Document"
    );
    if (bookingId) formData.append("bookingId", bookingId);
    if (sellRequestId) formData.append("sellRequestId", sellRequestId);
    if (identifierNumber.trim()) {
      formData.append("identifierNumber", identifierNumber.trim().toUpperCase());
    }

    try {
      setLoading(true);
      setFieldErrors({});
      const doc = await uploadDocument(formData);
      toast.success("Document encrypted and uploaded for review.");
      setTitle("");
      setIdentifierNumber("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onUploaded?.(doc);
    } catch (err) {
      const serverErrors = extractFieldErrors(err);
      if (Object.keys(serverErrors).length > 0) {
        setFieldErrors(serverErrors);
      }
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-2xl border border-beige bg-white p-5"
    >
      <div className="flex items-center gap-2 text-xs font-medium text-bronze">
        <Lock className="h-4 w-4 text-gold-dark" />
        <span>
          Files are AES-256 encrypted in private storage and reviewed manually by
          authorized Coxora Estates staff.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="doc-type" className="cx-label">
            Document Type <span className="text-red-600">*</span>
          </label>
          <select
            id="doc-type"
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="cx-input"
          >
            {Object.entries(DOCUMENT_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Document Label (Optional)"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setFieldErrors((prev) => ({ ...prev, title: "" }));
          }}
          error={fieldErrors.title}
          placeholder="e.g. Passport Front & Back"
        />

        <Input
          label="Reference / PAN / Masked ID (Optional)"
          value={identifierNumber}
          onChange={(e) => {
            setIdentifierNumber(e.target.value);
            setFieldErrors((prev) => ({ ...prev, identifierNumber: "" }));
          }}
          error={fieldErrors.identifierNumber}
          placeholder="Stored masked for verification reference"
        />

        <div>
          <label htmlFor="doc-file" className="cx-label">
            Select File (PDF, JPG, PNG up to 10 MB){" "}
            <span className="text-red-600">*</span>
          </label>
          <input
            ref={fileInputRef}
            id="doc-file"
            type="file"
            accept=".pdf,image/jpeg,image/jpg,image/png"
            aria-invalid={fieldErrors.file ? "true" : "false"}
            onChange={(e) => {
              const selected = e.target.files?.[0] || null;
              setFile(selected);
              setFieldErrors((prev) => ({
                ...prev,
                file: selected ? validateFile(selected) : "",
              }));
            }}
            className={`cx-input file:mr-3 file:rounded-md file:border-0 file:bg-ivory file:px-3 file:py-1 file:text-xs file:font-semibold file:text-bronze ${
              fieldErrors.file ? "border-red-500" : ""
            }`}
          />
          {fieldErrors.file && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {fieldErrors.file}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={loading}>
          <FileUp className="h-4 w-4" /> Upload Encrypted Document
        </Button>
      </div>
    </form>
  );
}
