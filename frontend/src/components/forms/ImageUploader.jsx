import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ImagePlus,
  RefreshCw,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import toast from "react-hot-toast";
import { resolveMediaUrl, ROOM_TAG_OPTIONS } from "../../utils/constants";
import Button from "../common/Button";

export default function ImageUploader({
  existingImages = [],
  onUploadFiles,
  onSetCover,
  onReorder,
  onDeleteImage,
  onUpdateImageMeta,
  onReplaceImage,
  uploading = false,
  progress = 0,
}) {
  const galleryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const [replaceTargetId, setReplaceTargetId] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [pendingPreviews, setPendingPreviews] = useState([]);
  const [defaultRoomTag, setDefaultRoomTag] = useState("other");
  const [defaultRepresentative, setDefaultRepresentative] = useState(false);

  const handleFilesSelected = async (fileList) => {
    const raw = Array.from(fileList || []);
    const files = raw.filter((f) =>
      ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(f.type)
    );
    if (files.length === 0) {
      toast.error("Please choose valid JPG, PNG, or WEBP image files.");
      return;
    }
    const oversized = files.find((f) => f.size > 8 * 1024 * 1024);
    if (oversized) {
      toast.error(`"${oversized.name}" exceeds the 8 MB maximum image size.`);
      return;
    }
    if (existingImages.length + files.length > 15) {
      toast.error("Maximum 15 property images allowed per listing.");
      return;
    }

    const previews = files.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPendingPreviews(previews);

    try {
      await onUploadFiles(files, {
        roomTag: defaultRoomTag,
        isRepresentative: defaultRepresentative,
      });
      previews.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPendingPreviews([]);
    } catch {
      previews.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPendingPreviews([]);
    }
  };

  const handleReplaceFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !replaceTargetId) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please choose a valid JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Replacement image exceeds 8 MB maximum size.");
      return;
    }
    try {
      await onReplaceImage?.(replaceTargetId, file);
    } finally {
      setReplaceTargetId(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFilesSelected(e.dataTransfer.files);
  };

  const moveImage = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= existingImages.length) return;
    const reordered = [...existingImages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, moved);
    onReorder?.(reordered.map((img) => img._id));
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragActive
            ? "border-gold bg-gold/10"
            : "border-beige bg-ivory/70 hover:border-gold/70"
        }`}
      >
        <UploadCloud className="h-10 w-10 text-gold-dark" />
        <p className="mt-3 text-sm font-semibold text-charcoal">
          Drag & drop property photos here
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          JPG, PNG, or WEBP up to 8 MB each. Automatically compressed & optimized without altering colors.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
          <label className="flex items-center gap-2 text-charcoal">
            <span className="font-medium text-neutral-600">Assign Room:</span>
            <select
              value={defaultRoomTag}
              onChange={(e) => setDefaultRoomTag(e.target.value)}
              className="rounded-lg border border-beige bg-white px-2.5 py-1.5 text-xs"
            >
              {ROOM_TAG_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-charcoal">
            <input
              type="checkbox"
              checked={defaultRepresentative}
              onChange={(e) => setDefaultRepresentative(e.target.checked)}
              className="h-3.5 w-3.5 accent-gold"
            />
            Mark as representative image
          </label>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="dark"
            size="sm"
            loading={uploading}
            onClick={() => galleryInputRef.current?.click()}
          >
            <ImagePlus className="h-4 w-4" /> Select from Gallery / Files
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera className="h-4 w-4" /> Capture with Camera
          </Button>
        </div>

        <input
          ref={galleryInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={handleReplaceFile}
        />

        {uploading && (
          <div className="mt-4 w-full max-w-xs">
            <div className="h-2 overflow-hidden rounded-full bg-beige">
              <div
                className="h-full bg-gold transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-bronze">Uploading... {progress}%</p>
          </div>
        )}
      </div>

      {pendingPreviews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {pendingPreviews.map((item, idx) => (
            <div
              key={idx}
              className="relative h-24 overflow-hidden rounded-xl border border-gold opacity-70"
            >
              <img
                src={item.previewUrl}
                alt="Uploading preview"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {existingImages.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {existingImages.map((img, idx) => (
            <div
              key={img._id}
              className={`group overflow-hidden rounded-xl border bg-white shadow-sm ${
                img.isCover ? "border-gold ring-2 ring-gold/30" : "border-beige"
              }`}
            >
              <div className="relative h-40 w-full bg-ivory">
                <img
                  src={resolveMediaUrl(img.url)}
                  alt={img.label || `Property photo ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                {img.isCover && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-charcoal">
                    <Star className="h-3 w-3 fill-current" /> Cover
                  </span>
                )}
                {img.isRepresentative && (
                  <span className="absolute right-2 top-2 rounded bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold text-bronze shadow-sm">
                    Representative
                  </span>
                )}
              </div>

              {onUpdateImageMeta && (
                <div className="space-y-2 border-t border-beige/60 bg-ivory/40 p-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Room assignment"
                      value={img.roomTag || "other"}
                      onChange={(e) =>
                        onUpdateImageMeta(img._id, { roomTag: e.target.value })
                      }
                      className="w-full rounded border border-beige bg-white px-2 py-1 text-[11px]"
                    >
                      {ROOM_TAG_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    defaultValue={img.label || ""}
                    placeholder="Image label (e.g. Living Room)"
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (val !== (img.label || "")) {
                        onUpdateImageMeta(img._id, { label: val });
                      }
                    }}
                    className="w-full rounded border border-beige bg-white px-2 py-1 text-[11px]"
                  />
                  <label className="flex items-center gap-1.5 text-[11px] text-neutral-700">
                    <input
                      type="checkbox"
                      checked={Boolean(img.isRepresentative)}
                      onChange={(e) =>
                        onUpdateImageMeta(img._id, {
                          isRepresentative: e.target.checked,
                        })
                      }
                      className="h-3 w-3 accent-gold"
                    />
                    Representative / reused image
                  </label>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-1 border-t border-beige/60 p-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveImage(idx, -1)}
                    disabled={idx === 0}
                    className="rounded p-1 text-neutral-600 hover:bg-ivory disabled:opacity-30"
                    title="Move left"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(idx, 1)}
                    disabled={idx === existingImages.length - 1}
                    className="rounded p-1 text-neutral-600 hover:bg-ivory disabled:opacity-30"
                    title="Move right"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {onReplaceImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setReplaceTargetId(img._id);
                        replaceInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1 rounded bg-ivory px-2 py-1 text-[11px] font-semibold text-charcoal hover:bg-gold/20"
                      title="Replace image"
                    >
                      <RefreshCw className="h-3 w-3" /> Replace
                    </button>
                  )}
                  {!img.isCover && (
                    <button
                      type="button"
                      onClick={() => onSetCover?.(img._id)}
                      className="rounded bg-ivory px-2 py-1 text-[11px] font-semibold text-bronze hover:bg-gold/20"
                    >
                      Set Cover
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteImage?.(img._id)}
                    className="rounded p-1 text-red-600 hover:bg-red-50"
                    aria-label="Delete image"
                    title="Delete image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
