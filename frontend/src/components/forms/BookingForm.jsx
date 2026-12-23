import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileCheck2,
  Lock,
  MapPin,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { getDocumentRequirements } from "../../services/documentService";
import { resolveMediaUrl } from "../../utils/constants";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  getTodayIndiaISO,
  isValidAadhaar,
  PAN_REGEX,
} from "../../utils/validation";
import { bookingSchema } from "../../validations/bookingSchema";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";

const DEFAULT_ALLOWED_MIMES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
];

const formatFileSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const formatAcceptedFormatsLabel = (formats = []) => {
  const list = formats.length ? formats : DEFAULT_ALLOWED_MIMES;
  const labels = new Set();
  for (const f of list) {
    if (f === "application/pdf") labels.add("PDF");
    else if (f === "image/jpeg" || f === "image/jpg") labels.add("JPG/JPEG");
    else if (f === "image/png") labels.add("PNG");
  }
  return Array.from(labels).join(", ") || "PDF, JPG, JPEG, PNG";
};

export default function BookingForm({
  property,
  onSubmitBooking,
  submitting = false,
  uploadProgress = 0,
  serverDocErrors = {},
}) {
  const { user } = useAuth();
  const formRef = useRef(null);

  const [requirements, setRequirements] = useState([]);
  const [reqLoading, setReqLoading] = useState(true);
  const [reqError, setReqError] = useState("");
  const [stagedDocs, setStagedDocs] = useState({});
  const [docErrors, setDocErrors] = useState({});
  const [previewDoc, setPreviewDoc] = useState(null);

  const transactionType =
    property?.listingPurpose === "rent" ? "rent" : "buy";
  const categoryId =
    property?.category?._id || property?.category || undefined;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: user?.fullName || "",
      email: user?.email || "",
      mobile: user?.mobile || "",
      alternateMobile: user?.alternateMobile || "",
      residentialAddress: user?.address || "",
      city: user?.city || "",
      state: user?.state || "",
      pinCode: user?.pinCode || "",
      occupation: user?.occupation || "",
      preferredVisitDate: "",
      requirements: "",
      message: "",
      consentAccepted: false,
    },
  });

  useEffect(() => {
    if (user) {
      reset((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || "",
        email: prev.email || user.email || "",
        mobile: prev.mobile || user.mobile || "",
        alternateMobile: prev.alternateMobile || user.alternateMobile || "",
        residentialAddress: prev.residentialAddress || user.address || "",
        city: prev.city || user.city || "",
        state: prev.state || user.state || "",
        pinCode: prev.pinCode || user.pinCode || "",
        occupation: prev.occupation || user.occupation || "",
      }));
    }
  }, [user, reset]);

  useEffect(() => {
    let active = true;
    setReqLoading(true);
    setReqError("");
    getDocumentRequirements(transactionType, categoryId)
      .then((list) => {
        if (!active) return;
        const rows = Array.isArray(list) ? list : [];
        setRequirements(rows);
        if (!rows.some((r) => r.isRequired)) {
          setReqError(
            "Mandatory document verification requirements are unavailable. Please try again later or contact Coxora Estates."
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        setRequirements([]);
        setReqError(
          err?.message ||
            "Unable to load mandatory document requirements configuration."
        );
      })
      .finally(() => {
        if (active) setReqLoading(false);
      });
    return () => {
      active = false;
    };
  }, [transactionType, categoryId]);

  useEffect(() => {
    if (serverDocErrors && Object.keys(serverDocErrors).length > 0) {
      setDocErrors((prev) => ({ ...prev, ...serverDocErrors }));
    }
  }, [serverDocErrors]);

  useEffect(() => {
    return () => {
      if (previewDoc?.url) URL.revokeObjectURL(previewDoc.url);
    };
  }, [previewDoc]);

  const requiredDocs = useMemo(
    () => requirements.filter((r) => r.isRequired),
    [requirements]
  );

  const uploadedRequiredCount = useMemo(
    () =>
      requiredDocs.filter((r) => Boolean(stagedDocs[r.documentType]?.file))
        .length,
    [requiredDocs, stagedDocs]
  );

  const validateSelectedFile = (file, reqItem) => {
    if (!file) return `${reqItem.label} is required.`;
    if (file.size === 0) return "Uploaded file cannot be empty.";
    const maxMb = reqItem.maxFileSizeMb || 10;
    if (file.size > maxMb * 1024 * 1024) {
      return `File size exceeds the ${maxMb} MB allowed limit.`;
    }
    const allowed = new Set([
      ...(reqItem.acceptedFormats?.length
        ? reqItem.acceptedFormats
        : DEFAULT_ALLOWED_MIMES),
    ]);
    if (allowed.has("image/jpeg")) allowed.add("image/jpg");
    if (!allowed.has(file.type)) {
      return `Unsupported file format. Accepted: ${formatAcceptedFormatsLabel(
        reqItem.acceptedFormats
      )}.`;
    }
    return "";
  };

  const handleFileChange = (reqItem, file) => {
    if (!file) return;
    const errorMsg = validateSelectedFile(file, reqItem);
    if (errorMsg) {
      setDocErrors((prev) => ({ ...prev, [reqItem.documentType]: errorMsg }));
      return;
    }

    setStagedDocs((prev) => ({
      ...prev,
      [reqItem.documentType]: {
        ...(prev[reqItem.documentType] || {}),
        file,
        documentType: reqItem.documentType,
        title: reqItem.label,
      },
    }));
    setDocErrors((prev) => ({ ...prev, [reqItem.documentType]: "" }));
  };

  const handleRemoveFile = (docType) => {
    setStagedDocs((prev) => {
      const next = { ...prev };
      if (next[docType]) {
        next[docType] = { ...next[docType], file: null };
      }
      return next;
    });
  };

  const handleIdentifierChange = (docType, val) => {
    setStagedDocs((prev) => ({
      ...prev,
      [docType]: {
        ...(prev[docType] || {}),
        documentType: docType,
        identifierNumber: val,
      },
    }));
    setDocErrors((prev) => ({ ...prev, [`${docType}_id`]: "" }));
  };

  const openFilePreview = (reqItem, file) => {
    if (!file) return;
    if (previewDoc?.url) URL.revokeObjectURL(previewDoc.url);
    const url = URL.createObjectURL(file);
    setPreviewDoc({
      url,
      mimeType: file.type,
      name: file.name,
      title: reqItem.label,
    });
  };

  const validateAllDocuments = () => {
    const nextErrors = {};

    if (reqError || requiredDocs.length === 0) {
      nextErrors._config =
        reqError ||
        "Document verification configuration could not be loaded.";
      return nextErrors;
    }

    for (const reqItem of requirements) {
      const entry = stagedDocs[reqItem.documentType];
      if (reqItem.isRequired && !entry?.file) {
        nextErrors[reqItem.documentType] = `${reqItem.label} is required.`;
      } else if (entry?.file) {
        const fileErr = validateSelectedFile(entry.file, reqItem);
        if (fileErr) nextErrors[reqItem.documentType] = fileErr;
      }

      const idVal = (entry?.identifierNumber || "").trim().toUpperCase();
      if (idVal) {
        const compact = idVal.replace(/[\s-]/g, "");
        if (/^[0-9]{12}$/.test(compact) && !isValidAadhaar(compact)) {
          nextErrors[`${reqItem.documentType}_id`] =
            "Please enter a valid 12-digit Aadhaar number.";
        } else if (
          !/^([A-Z]{5}[0-9]{4}[A-Z])$/.test(compact) &&
          !PAN_REGEX.test(compact) &&
          !/^[0-9]{12}$/.test(compact) &&
          !/^[A-Z0-9-]{4,30}$/.test(idVal)
        ) {
          nextErrors[`${reqItem.documentType}_id`] =
            "Reference ID must be 4-30 alphanumeric characters or valid PAN/Aadhaar.";
        }
      }
    }

    return nextErrors;
  };

  const onValidatedSubmit = async (values) => {
    const nextDocErrors = validateAllDocuments();
    if (Object.keys(nextDocErrors).length > 0) {
      setDocErrors(nextDocErrors);
      const firstKey = Object.keys(nextDocErrors)[0];
      const targetEl = formRef.current?.querySelector(
        `[data-doc-slot="${firstKey}"]`
      );
      if (targetEl && typeof targetEl.scrollIntoView === "function") {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const formData = new FormData();
    formData.append("propertyId", property._id);
    formData.append(
      "customerInfo",
      JSON.stringify({
        fullName: values.fullName,
        email: values.email,
        mobile: values.mobile,
        alternateMobile: values.alternateMobile || "",
        residentialAddress: values.residentialAddress,
        city: values.city,
        state: values.state,
        pinCode: values.pinCode,
        occupation: values.occupation || "",
      })
    );
    if (values.preferredVisitDate) {
      formData.append("preferredVisitDate", values.preferredVisitDate);
    }
    if (values.requirements) formData.append("requirements", values.requirements);
    if (values.message) formData.append("message", values.message);
    formData.append("consentAccepted", String(Boolean(values.consentAccepted)));

    const documentMeta = [];
    for (const reqItem of requirements) {
      const entry = stagedDocs[reqItem.documentType];
      if (entry?.file) {
        formData.append("documents", entry.file);
        documentMeta.push({
          documentType: reqItem.documentType,
          title: reqItem.label,
          identifierNumber: (entry.identifierNumber || "").trim().toUpperCase(),
        });
      }
    }
    formData.append("documentMeta", JSON.stringify(documentMeta));

    await onSubmitBooking(formData);
  };

  const handleInvalidForm = () => {
    // Also surface missing document errors together so the user sees every gap at once
    const nextDocErrors = validateAllDocuments();
    if (Object.keys(nextDocErrors).length > 0) {
      setDocErrors(nextDocErrors);
    }
  };

  const coverUrl =
    resolveMediaUrl(property?.coverImage?.url || property?.images?.[0]?.url) ||
    "/images/placeholders/property-placeholder.webp";

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit(onValidatedSubmit, handleInvalidForm)}
      noValidate
      className="space-y-8"
    >
      {/* SECTION A: Selected Property Information */}
      <section className="rounded-2xl border border-beige bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-beige pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-bronze">
              Section A &bull; Selected Property Information
            </p>
            <h2 className="font-heading text-xl font-bold text-charcoal">
              Property Summary
            </h2>
          </div>
          <span className="rounded-full bg-charcoal px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            {property.listingPurpose === "rent" ? "Rental Booking" : "Purchase Booking"}
          </span>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row">
          <img
            src={coverUrl}
            alt={property.title}
            className="h-40 w-full rounded-xl object-cover sm:w-56 sm:shrink-0"
          />
          <div className="grid flex-1 gap-3 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="font-mono text-xs font-semibold text-bronze">
                Ref ID: {property.propertyCode}
              </p>
              <h3 className="font-heading text-lg font-bold text-charcoal">
                {property.title}
              </h3>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-600">
                <MapPin className="h-3.5 w-3.5 text-gold-dark" />
                {property.locality}, {property.city}, {property.state}
              </p>
            </div>
            <div>
              <span className="text-xs text-neutral-500">Property Category</span>
              <p className="font-semibold text-charcoal">
                {property.category?.name || "Residential"}
              </p>
            </div>
            <div>
              <span className="text-xs text-neutral-500">
                {property.listingPurpose === "rent" ? "Monthly Rent" : "Property Price"}
              </span>
              <p className="font-heading text-base font-bold text-charcoal">
                {formatCurrency(
                  property.listingPurpose === "rent"
                    ? property.monthlyRent
                    : property.price
                )}
                {property.listingPurpose === "rent" ? " / month" : ""}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: Customer Information */}
      <section className="space-y-4 rounded-2xl border border-beige bg-white p-6 shadow-sm">
        <div className="border-b border-beige pb-3">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-bronze">
            Section B &bull; Customer Information
          </p>
          <h2 className="font-heading text-xl font-bold text-charcoal">
            Applicant & Booking Details
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            required
            {...register("fullName")}
            error={errors.fullName?.message}
          />
          <Input
            label="Email Address"
            type="email"
            required
            {...register("email")}
            error={errors.email?.message}
          />
          <Input
            label="Mobile Number"
            type="tel"
            inputMode="tel"
            required
            placeholder="+91 9876543210"
            {...register("mobile")}
            error={errors.mobile?.message}
          />
          <Input
            label="Alternate Mobile (Optional)"
            type="tel"
            inputMode="tel"
            placeholder="+91 9876543211"
            {...register("alternateMobile")}
            error={errors.alternateMobile?.message}
          />
          <div className="sm:col-span-2">
            <Input
              label="Residential Address"
              required
              {...register("residentialAddress")}
              error={errors.residentialAddress?.message}
            />
          </div>
          <Input
            label="City"
            required
            {...register("city")}
            error={errors.city?.message}
          />
          <Input
            label="State"
            required
            {...register("state")}
            error={errors.state?.message}
          />
          <Input
            label="PIN Code"
            required
            maxLength={6}
            inputMode="numeric"
            placeholder="201310"
            {...register("pinCode")}
            error={errors.pinCode?.message}
          />
          <Input
            label="Occupation (Optional)"
            {...register("occupation")}
            error={errors.occupation?.message}
          />
          <Input
            label="Preferred Site Visit Date (Optional)"
            type="date"
            min={getTodayIndiaISO()}
            {...register("preferredVisitDate")}
            error={errors.preferredVisitDate?.message}
          />
          <div className="sm:col-span-2">
            <label className="cx-label">
              {property.listingPurpose === "rent"
                ? "Rental Preferences (Optional)"
                : "Booking Requirements (Optional)"}
            </label>
            <textarea
              rows={2}
              {...register("requirements")}
              className="cx-input"
              placeholder="Share financing, possession, or family move-in timeline preferences"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="cx-label">Additional Message (Optional)</label>
            <textarea rows={2} {...register("message")} className="cx-input" />
          </div>
        </div>
      </section>

      {/* SECTION C: Mandatory Document Upload */}
      <section className="space-y-5 rounded-2xl border border-gold/40 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-bronze">
              Section C &bull; Mandatory Document Upload
            </p>
            <h2 className="font-heading text-xl font-bold text-charcoal">
              Required Documents for Property Booking
            </h2>
            <p className="mt-1 text-xs text-neutral-600">
              Please upload the required documents to complete your booking
              request. Our team will verify your documents before approving your
              booking.
            </p>
          </div>

          {!reqLoading && !reqError && (
            <div className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-xs font-semibold text-charcoal">
              Required documents uploaded:{" "}
              <span className="text-bronze">
                {uploadedRequiredCount} of {requiredDocs.length}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-beige bg-ivory/70 px-3.5 py-2.5 text-xs text-neutral-700">
          <Lock className="h-4 w-4 shrink-0 text-gold-dark" />
          <span>
            Documents are stored privately with AES-256 encryption for manual
            verification by authorized Coxora Estates staff only. Accepted
            formats: PDF, JPG, JPEG, PNG (max 10 MB per document).
          </span>
        </div>

        {reqLoading ? (
          <p className="py-4 text-sm text-neutral-500">
            Loading document verification requirements...
          </p>
        ) : reqError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{reqError}</span>
          </div>
        ) : (
          <div className="space-y-4">
            {requirements.map((reqItem) => {
              const docType = reqItem.documentType;
              const entry = stagedDocs[docType] || {};
              const file = entry.file || null;
              const slotError = docErrors[docType] || "";
              const idError = docErrors[`${docType}_id`] || "";
              const maxMb = reqItem.maxFileSizeMb || 10;
              const acceptedLabel = formatAcceptedFormatsLabel(
                reqItem.acceptedFormats
              );

              return (
                <div
                  key={docType}
                  data-doc-slot={docType}
                  className={`rounded-2xl border p-4 transition ${
                    slotError
                      ? "border-red-300 bg-red-50/40"
                      : file
                      ? "border-emerald-300 bg-emerald-50/30"
                      : "border-beige bg-ivory/40"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-base font-semibold text-charcoal">
                          {reqItem.label}
                          {reqItem.isRequired && (
                            <span className="ml-1 text-red-600">*</span>
                          )}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            reqItem.isRequired
                              ? "bg-charcoal text-gold-light"
                              : "bg-beige text-neutral-700"
                          }`}
                        >
                          {reqItem.isRequired ? "Mandatory" : "Optional"}
                        </span>
                      </div>

                      {reqItem.description && (
                        <p className="text-xs text-neutral-600">
                          {reqItem.description}
                        </p>
                      )}

                      {reqItem.acceptedAlternatives?.length > 0 && (
                        <p className="text-[11px] text-neutral-500">
                          Accepted options:{" "}
                          {reqItem.acceptedAlternatives.join(", ")}
                        </p>
                      )}

                      <p className="text-[11px] text-neutral-500">
                        Formats: {acceptedLabel} &bull; Max size: {maxMb} MB
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <label
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                          file
                            ? "border border-beige bg-white text-charcoal hover:border-gold"
                            : "bg-gold text-charcoal hover:bg-gold-dark hover:text-white"
                        }`}
                      >
                        {file ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5" /> Replace File
                          </>
                        ) : (
                          <>
                            <Upload className="h-3.5 w-3.5" /> Upload Document
                          </>
                        )}
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          aria-label={`Upload ${reqItem.label}`}
                          className="hidden"
                          onChange={(e) => {
                            const picked = e.target.files?.[0];
                            if (picked) handleFileChange(reqItem, picked);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {file && (
                        <>
                          <button
                            type="button"
                            onClick={() => openFilePreview(reqItem, file)}
                            className="inline-flex items-center gap-1 rounded-lg border border-beige bg-white px-3 py-2 text-xs font-semibold text-charcoal hover:border-gold"
                          >
                            <Eye className="h-3.5 w-3.5 text-bronze" /> Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(docType)}
                            aria-label={`Remove ${reqItem.label}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {file && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs">
                      <span className="flex items-center gap-2 font-medium text-emerald-800">
                        <FileCheck2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-neutral-500">
                          ({formatFileSize(file.size)})
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Ready for submission
                      </span>
                    </div>
                  )}

                  <div className="mt-3 sm:max-w-xs">
                    <Input
                      label="Document / Reference Number (Optional, auto-masked)"
                      value={entry.identifierNumber || ""}
                      placeholder="Optional ID last-4 / PAN / ref"
                      onChange={(e) =>
                        handleIdentifierChange(docType, e.target.value)
                      }
                      error={idError}
                    />
                  </div>

                  {slotError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs font-medium text-red-600"
                    >
                      {slotError}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION D: Consent and Declaration */}
      <section className="space-y-4 rounded-2xl border border-beige bg-white p-6 shadow-sm">
        <div className="border-b border-beige pb-3">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-bronze">
            Section D &bull; Consent and Declaration
          </p>
          <h2 className="font-heading text-xl font-bold text-charcoal">
            Declaration & Authorization
          </h2>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-neutral-700">
          <input
            type="checkbox"
            {...register("consentAccepted")}
            className="mt-0.5 h-4 w-4 shrink-0 accent-gold"
          />
          <span>
            I confirm that all submitted information is accurate, authorize
            Coxora Estates to review my uploaded documents for this booking
            verification purpose, and accept the{" "}
            <Link to="/terms" className="font-semibold text-bronze underline">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="font-semibold text-bronze underline">
              Privacy Policy
            </Link>
            . <span className="text-red-600">*</span>
          </span>
        </label>
        {errors.consentAccepted && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {errors.consentAccepted.message}
          </p>
        )}
      </section>

      {/* SECTION E: Submit Booking */}
      <section className="space-y-3 rounded-2xl border border-beige bg-white p-6 shadow-sm">
        {submitting && uploadProgress > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-charcoal">
              <span>Uploading &amp; encrypting verification documents...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-beige">
              <div
                className="h-full bg-gold transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-neutral-600">
            Booking status starts as{" "}
            <strong className="text-charcoal">
              Pending Document Verification
            </strong>
            . Property reservation is confirmed only after document approval.
          </p>
          <Button
            type="submit"
            loading={submitting}
            disabled={reqLoading || Boolean(reqError)}
          >
            Submit Booking Request
          </Button>
        </div>
      </section>

      {/* Document Preview Modal */}
      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || "Document Preview"}
        maxWidth="max-w-3xl"
      >
        {previewDoc && (
          <div className="space-y-3">
            <p className="text-xs text-neutral-500">{previewDoc.name}</p>
            {previewDoc.mimeType === "application/pdf" ? (
              <iframe
                src={previewDoc.url}
                title={previewDoc.title}
                className="h-[60vh] w-full rounded-xl border border-beige"
              />
            ) : (
              <img
                src={previewDoc.url}
                alt={previewDoc.title}
                className="mx-auto max-h-[60vh] rounded-xl object-contain"
              />
            )}
          </div>
        )}
      </Modal>
    </form>
  );
}
