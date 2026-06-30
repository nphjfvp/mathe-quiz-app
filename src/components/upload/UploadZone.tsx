"use client";

import { useState, useCallback, useRef, type DragEvent } from "react";
import type { Document } from "@/types";

interface Props {
  onUpload: (docs: Document[]) => void;
  isAnalyzing: boolean;
}

export default function UploadZone({ onUpload, isAnalyzing }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const valid = Array.from(newFiles).filter((f) => {
        const ext = f.name.split(".").pop()?.toLowerCase();
        return ["pdf", "docx", "png", "jpg", "jpeg", "ppt", "pptx"].includes(
          ext || ""
        );
      });
      setFiles((prev) => [...prev, ...valid]);

      const docs: Document[] = valid.map((f) => ({
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: f.name,
        fileType: f.name.match(/\.(pdf|docx|ppt|pptx)$/i)
          ? (f.name.split(".").pop()!.toLowerCase() as "pdf" | "docx" | "ppt")
          : "image",
        uploadedAt: new Date().toISOString(),
        status: "pending",
      }));
      onUpload(docs);
    },
    [onUpload]
  );

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const dropProps = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
  };

  return (
    <div className="space-y-4">
      <div
        {...dropProps}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          dragOver
            ? "border-blue-400 bg-blue-500/10"
            : "border-slate-600 hover:border-slate-500 hover:bg-slate-800/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.ppt,.pptx,.png,.jpg,.jpeg"
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <div className="text-4xl mb-3">📄</div>
        <p className="text-slate-300 font-medium">
          Skripte hier ablegen oder klicken
        </p>
        <p className="text-slate-500 text-sm mt-1">
          PDF, DOCX, PPT, Bilder — mehrere möglich
        </p>
      </div>

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f) => (
            <li
              key={f.name}
              className="flex items-center justify-between bg-slate-800 rounded-lg px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">
                  {f.name.endsWith(".pdf")
                    ? "📕"
                    : f.name.match(/\.(png|jpg|jpeg)$/i)
                      ? "🖼️"
                      : "📘"}
                </span>
                <div>
                  <p className="text-sm font-medium">{f.name}</p>
                  <p className="text-xs text-slate-400">
                    {(f.size / 1024 / 1024).toFixed(1)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeFile(f.name)}
                className="text-slate-500 hover:text-red-400 text-sm"
                disabled={isAnalyzing}
              >
                Entfernen
              </button>
            </li>
          ))}
        </ul>
      )}

      {isAnalyzing && (
        <div className="flex items-center gap-3 text-blue-400 text-sm">
          <span className="animate-spin">⏳</span>
          KI analysiert Skripte...
        </div>
      )}
    </div>
  );
}
