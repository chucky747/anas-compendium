"use client";

import { useState, useRef, type DragEvent, type ChangeEvent } from "react";
import { Upload, X, Loader2 } from "lucide-react";

interface ImageUploadProps {
  name: string;
  label: string;
  defaultValue?: string;
  error?: string;
  /** If true, multiple images can be uploaded. */
  multiple?: boolean;
  /** Called when images change — receives array of URLs. */
  onChange?: (urls: string[]) => void;
}

/**
 * Image upload component with drag-and-drop, preview, and upload progress.
 * POSTs to /admin/api/upload, returns URL. Supports single or multiple images.
 */
export function ImageUpload({
  name,
  label,
  defaultValue = "",
  multiple = false,
  error,
  onChange,
}: ImageUploadProps) {
  const [images, setImages] = useState<string[]>(
    defaultValue ? defaultValue.split("\n").filter(Boolean) : [],
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function uploadFile(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/admin/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setUploadError(data.error ?? "Upload failed");
        return null;
      }
      const data = await res.json();
      return data.url as string;
    } catch {
      setUploadError("Upload failed. Check your connection.");
      return null;
    }
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError("");
    setUploading(true);

    const urls: string[] = multiple ? [...images] : [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        setUploadError(`"${file.name}" is not an image file.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(`"${file.name}" is too large (max 5 MB).`);
        continue;
      }
      const url = await uploadFile(file);
      if (url) urls.push(url);
    }

    setImages(multiple ? urls : urls.slice(-1)); // single mode: keep last only
    onChange?.(multiple ? urls : urls.slice(-1));
    setUploading(false);
  }

  function removeImage(index: number) {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
    onChange?.(updated);
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-900 mb-1">
        {label}
      </label>

      {/* Upload drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${
            dragOver
              ? "border-[var(--admin-accent)] bg-[var(--admin-accent)]/5"
              : "border-[var(--admin-border)] hover:border-[var(--admin-text-secondary)] bg-[var(--admin-bg-alt)]"
          }`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            Uploading...
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
            <Upload className="h-6 w-6" />
            <span>
              Drag &amp; drop or{" "}
              <span className="text-blue-600 font-medium">
                browse
              </span>
            </span>
            <span className="text-xs text-gray-500">
              JPEG, PNG, WebP, GIF, SVG — max 5 MB
            </span>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="hidden"
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            handleFiles(e.target.files)
          }
        />
      </div>

      {/* Previews */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {images.map((src, i) => (
            <div key={src} className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element -- uploaded images, unknown dimensions */}
              <img
                src={src}
                alt={`Upload ${i + 1}`}
                className="h-20 w-20 object-cover rounded-md border border-[var(--admin-border)]"
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5
                           opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label={`Remove image ${i + 1}`}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Hidden inputs for form submission */}
      {images.map((src, i) => (
        <input key={`${name}-${i}`} type="hidden" name={`${name}[]`} value={src} />
      ))}

      {uploadError && (
        <p className="mt-1 text-xs text-red-600">{uploadError}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
