import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  tone?: "default" | "brand" | "success" | "warning" | "purple" | "cyan";
}

const toneMap = {
  default: "border-border bg-slate-900/60 text-slate-200",
  brand: "border-brand/40 bg-brand/15 text-brand",
  success: "border-success/40 bg-success/15 text-success",
  warning: "border-human/40 bg-human/15 text-human",
  purple: "border-approval/40 bg-approval/15 text-approval",
  cyan: "border-data/40 bg-data/15 text-data",
};

export function Badge({ children, tone = "default" }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${toneMap[tone]}`}>
      {children}
    </span>
  );
}
