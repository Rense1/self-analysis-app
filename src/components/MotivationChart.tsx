"use client";

import { useId } from "react";
import { MOTIVATION_MAX, MOTIVATION_MIN } from "@/lib/periods";
import type { PeriodId } from "@/lib/types";

export interface ChartPoint {
  id: PeriodId;
  label: string;
  value: number;
}

interface Props {
  points: ChartPoint[];
  peakIds?: PeriodId[];
  selectedId?: PeriodId | null;
  onSelect?: (id: PeriodId) => void;
  width?: number;
  height?: number;
  title?: string;
}

const PAD = { top: 28, right: 24, bottom: 40, left: 48 };
const COLORS = {
  line: "#4f46e5",
  area: "#6366f1",
  grid: "#e5e7eb",
  zero: "#9ca3af",
  text: "#6b7280",
  pos: "#4f46e5",
  neg: "#e11d48",
  peak: "#f59e0b",
};

export default function MotivationChart({
  points,
  peakIds = [],
  selectedId = null,
  onSelect,
  width = 800,
  height = 320,
  title = "モチベーショングラフ",
}: Props) {
  const innerW = width - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const range = MOTIVATION_MAX - MOTIVATION_MIN;

  // 点の左右に余白を設け、端の値ラベルが軸目盛りと重ならないようにする
  const INSET = 28;
  const plotW = innerW - INSET * 2;
  const x = (i: number) =>
    PAD.left + INSET + (points.length <= 1 ? plotW / 2 : (plotW * i) / (points.length - 1));
  const y = (v: number) => PAD.top + ((MOTIVATION_MAX - v) / range) * innerH;
  const zeroY = y(0);

  const coords = points.map((p, i) => ({ ...p, cx: x(i), cy: y(p.value) }));
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.cx},${c.cy}`).join(" ");
  const areaPath =
    coords.length > 0
      ? `${linePath} L${coords[coords.length - 1].cx},${zeroY} L${coords[0].cx},${zeroY} Z`
      : "";
  const ticks = [100, 50, 0, -50, -100];
  const gradId = `motivation-area-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      // 操作用の場合は同等のボタン群を別途用意するので、SVG自体は支援技術から隠す
      role={onSelect ? undefined : "img"}
      aria-label={onSelect ? undefined : title}
      aria-hidden={onSelect ? true : undefined}
      style={{ display: "block", fontFamily: "inherit" }}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={COLORS.area} stopOpacity={0.25} />
          <stop offset="50%" stopColor={COLORS.area} stopOpacity={0.05} />
          <stop offset="100%" stopColor={COLORS.neg} stopOpacity={0.2} />
        </linearGradient>
      </defs>

      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={PAD.left}
            x2={width - PAD.right}
            y1={y(t)}
            y2={y(t)}
            stroke={t === 0 ? COLORS.zero : COLORS.grid}
            strokeDasharray={t === 0 ? undefined : "4 4"}
            strokeWidth={t === 0 ? 1.5 : 1}
          />
          <text x={PAD.left - 10} y={y(t) + 4} textAnchor="end" fontSize={12} fill={COLORS.text}>
            {t > 0 ? `+${t}` : t}
          </text>
        </g>
      ))}

      {coords.length > 0 && <path d={areaPath} fill={`url(#${gradId})`} />}
      {coords.length > 1 && (
        <path d={linePath} fill="none" stroke={COLORS.line} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      )}

      {coords.map((c) => {
        const isPeak = peakIds.includes(c.id);
        const isSelected = selectedId === c.id;
        const color = c.value < 0 ? COLORS.neg : COLORS.pos;
        return (
          <g
            key={c.id}
            onClick={onSelect ? () => onSelect(c.id) : undefined}
            style={{ cursor: onSelect ? "pointer" : "default" }}
          >
            <title>{`${c.label}: ${c.value}`}</title>
            {/* クリック判定を広げる透明領域 */}
            {onSelect && <circle cx={c.cx} cy={c.cy} r={16} fill="transparent" />}
            {isPeak && <circle cx={c.cx} cy={c.cy} r={11} fill="none" stroke={COLORS.peak} strokeWidth={2.5} />}
            <circle
              cx={c.cx}
              cy={c.cy}
              r={isSelected ? 8 : 6}
              fill={isSelected ? color : "#fff"}
              stroke={color}
              strokeWidth={3}
            />
            <text
              x={c.cx}
              y={c.value >= 0 ? c.cy - 16 : c.cy + 24}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              fill={isPeak ? "#b45309" : color}
            >
              {c.value > 0 ? `+${c.value}` : c.value}
            </text>
            <text x={c.cx} y={height - 14} textAnchor="middle" fontSize={12} fill={COLORS.text}>
              {c.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
