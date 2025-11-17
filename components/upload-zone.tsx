"use client";

import { Upload } from "lucide-react";
import { useRef, useState } from "react";

interface UploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

export function UploadZone({ onFilesSelected, disabled }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
    // Reset input so same file can be selected again
    e.target.value = "";
  };

  return (
    <>
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group relative overflow-hidden flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed py-20 transition-all ${
          isDragOver
            ? "border-primary-400 bg-gradient-to-br from-primary-50 to-primary-100 shadow-soft"
            : "border-slate-300 bg-white hover:border-primary-300 hover:bg-gradient-to-br hover:from-slate-50 hover:to-primary-50/30 hover:shadow-soft"
        } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      >
        {/* Subtle gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary-500/5 opacity-0 transition-opacity group-hover:opacity-100" />

        <div className="relative text-center">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl transition-all ${
              isDragOver
                ? "bg-gradient-to-br from-primary-100 to-primary-200 shadow-soft"
                : "bg-slate-100 group-hover:bg-gradient-to-br group-hover:from-primary-100 group-hover:to-primary-200"
            }`}
          >
            <Upload
              className={`h-8 w-8 transition-all ${
                isDragOver ? "text-primary-600 scale-110" : "text-slate-500 group-hover:text-primary-600 group-hover:scale-105"
              }`}
              strokeWidth={2}
            />
          </div>
          <p className="mt-5 text-lg font-bold text-slate-900">
            Drop PDF files here
          </p>
          <p className="mt-2 text-sm text-slate-600">
            or{" "}
            <span className="font-bold text-orange-600 transition-colors">
              click to browse
            </span>
          </p>
          <p className="mt-5 text-xs font-medium text-slate-400">
            Multiple PDFs supported • Max 10MB per file
          </p>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
        disabled={disabled}
      />
    </>
  );
}
