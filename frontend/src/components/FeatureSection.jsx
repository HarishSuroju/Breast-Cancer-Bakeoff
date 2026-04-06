import { useState } from "react";

export default function FeatureSection({
  title,
  subtitle,
  features,
  values,
  onChange,
  defaultOpen = false
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-slate-200 rounded-xl bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3"
      >
        <div className="text-left">
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          {subtitle && <div className="text-xs text-slate-500">{subtitle}</div>}
        </div>
        <span className="text-slate-600 text-sm">{open ? "Hide" : "Show"}</span>
      </button>

      {open && (
        <div className="px-4 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {features.map((f) => (
              <label key={f.name} className="block">
                <div className="text-xs text-slate-600 mb-1">{f.name}</div>
                <input
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  type="number"
                  step="any"
                  min={f.min}
                  max={f.max}
                  value={values[f.name] ?? ""}
                  onChange={(e) =>
                    onChange(
                      f.name,
                      e.target.value === "" ? "" : parseFloat(e.target.value)
                    )
                  }
                />
                <div className="mt-1 text-[11px] text-slate-400">
                  min {f.min.toFixed(3)} · max {f.max.toFixed(3)}
                </div>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}