"use client";

import { useRef, useState, useCallback, useEffect } from "react";

interface Point {
  x: number;
  y: number;
  pressure: number;
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
}

interface Props {
  onExport?: (base64: string) => void;
  className?: string;
  height?: number;
}

const COLORS = ["#ffffff", "#000000", "#3b82f6", "#ef4444", "#22c55e"];
const BASE_WIDTH = 2.5;
const MAX_WIDTH = 6;
const MIN_PRESSURE = 0.1;

export default function HandwritingCanvas({
  onExport,
  className = "",
  height = 500,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  const [color, setColor] = useState("#ffffff");
  const [isEraser, setIsEraser] = useState(false);
  const isDrawing = useRef(false);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const allStrokes = currentStroke
      ? [...strokes, currentStroke]
      : strokes;

    for (const stroke of allStrokes) {
      if (stroke.points.length < 2) continue;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 0; i < stroke.points.length - 1; i++) {
        const p0 = stroke.points[i];
        const p1 = stroke.points[i + 1];
        const mid = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
        ctx.lineWidth = isEraser
          ? 20
          : Math.min(MAX_WIDTH, BASE_WIDTH + p0.pressure * 4);
        if (i === 0) ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p0.x, p0.y, mid.x, mid.y);
      }
      ctx.stroke();
    }
  }, [strokes, currentStroke, isEraser]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const getPos = (e: React.PointerEvent): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      pressure: e.pressure || MIN_PRESSURE,
    };
  };

  const handleDown = (e: React.PointerEvent) => {
    canvasRef.current?.setPointerCapture(e.pointerId);
    isDrawing.current = true;
    const pt = getPos(e);
    setCurrentStroke({
      points: [pt],
      color: isEraser ? "#0f172a" : color,
      width: BASE_WIDTH,
    });
  };

  const handleMove = (e: React.PointerEvent) => {
    if (!isDrawing.current || !currentStroke) return;
    const pt = getPos(e);
    setCurrentStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null
    );
  };

  const handleUp = () => {
    isDrawing.current = false;
    if (currentStroke && currentStroke.points.length > 0) {
      setStrokes((prev) => [...prev, currentStroke]);
    }
    setCurrentStroke(null);
  };

  const exportImage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const data = canvas.toDataURL("image/png").split(",")[1];
    onExport?.(data);
  }, [onExport]);

  // Sync canvas size to parent width
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = height;
      redraw();
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [height, redraw]);

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-center gap-2 flex-wrap">
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => {
              setColor(c);
              setIsEraser(false);
            }}
            className={`w-8 h-8 rounded-full border-2 transition-transform ${
              color === c && !isEraser
                ? "border-white scale-110"
                : "border-transparent"
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
        <div className="w-px h-6 bg-slate-600 mx-1" />
        <button
          onClick={() => setIsEraser(!isEraser)}
          className={`px-3 py-1 rounded text-sm ${
            isEraser
              ? "bg-slate-600 text-white"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Radierer
        </button>
        <button
          onClick={() => setStrokes((prev) => prev.slice(0, -1))}
          className="px-3 py-1 rounded text-sm text-slate-400 hover:text-white"
        >
          ↩ Rückgängig
        </button>
        <button
          onClick={() => setStrokes([])}
          className="px-3 py-1 rounded text-sm text-red-400 hover:text-red-300"
        >
          ✕ Alles löschen
        </button>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full rounded-xl bg-slate-900 border border-slate-700 touch-none cursor-crosshair"
        style={{ height }}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerLeave={handleUp}
      />

      {onExport && (
        <button
          onClick={exportImage}
          className="text-sm text-slate-500 hover:text-slate-300 self-end"
        >
          Bild exportieren
        </button>
      )}
    </div>
  );
}
