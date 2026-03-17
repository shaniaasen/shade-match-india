import { ReactNode } from "react";

type StepFieldProps = {
  step: number;
  label: string;
  hint?: string;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
};

export function StepField({
  step,
  label,
  hint,
  active = false,
  disabled = false,
  children
}: StepFieldProps) {
  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        active
          ? "border-mauve-200 bg-white shadow-petal"
          : "border-blush-200 bg-white/90"
      } ${disabled ? "opacity-60" : ""}`}
    >
      <div className="mb-3 flex items-start gap-3">
        <span
          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full text-xs font-semibold ${
            active ? "bg-berry-500 text-white" : "bg-blush-100 text-cocoa-700"
          }`}
        >
          {step}
        </span>
        <div>
          <p className="text-sm font-semibold text-cocoa-900">{label}</p>
          {hint ? <p className="text-xs text-cocoa-600">{hint}</p> : null}
        </div>
      </div>
      {children}
    </div>
  );
}
