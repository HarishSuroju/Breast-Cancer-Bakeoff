import { useEffect, useMemo, useState } from "react";
import { fetchSchema, predict } from "./api";
import { groupFeatures } from "./utils/groupFeatures";

import FeatureSection from "./components/FeatureSection";
import Reports from "./components/Reports";

// Simple tab state to switch between main and reports
import { useState as useTabState } from "react";

export default function App() {
  const [tab, setTab] = useTabState("predict");
  const [schema, setSchema] = useState(null);
  const [values, setValues] = useState({});
  const [defaults, setDefaults] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSchema().then((s) => {
      setSchema(s);
      const d = {};
      s.features.forEach((f) => (d[f.name] = f.default));
      setDefaults(d);
      setValues(d);
    });
  }, []);

  const groups = useMemo(() => {
    if (!schema) return null;
    return groupFeatures(schema.features);
  }, [schema]);

  const onChange = (name, v) => {
    setValues((prev) => ({ ...prev, [name]: v }));
  };

  const resetDefaults = () => {
    setValues(defaults);
    setResult(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await predict(values);
    setResult(res);
    setLoading(false);
  };


  if (tab === "reports") {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-5xl mx-auto p-6">
          <header className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Breast Cancer Predictor</h1>
              <p className="text-slate-600 mt-1">React + Tailwind frontend calling a FastAPI model server.</p>
            </div>
            <button
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-100"
              onClick={() => setTab("predict")}
            >
              Back to Predictor
            </button>
          </header>
          <Reports />
          <footer className="text-xs text-slate-400 mt-8">API: http://localhost:8000 · UI: http://localhost:5173</footer>
        </div>
      </div>
    );
  }

  if (!schema) {
    return <div className="min-h-screen bg-slate-50 p-6">Loading schema...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto p-6">

        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Breast Cancer Predictor</h1>
            <p className="text-slate-600 mt-1">React + Tailwind frontend calling a FastAPI model server.</p>
          </div>
          <button
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-100"
            onClick={() => setTab("reports")}
          >
            View Reports
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetDefaults}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-100"
                >
                  Reset to defaults
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {loading ? "Predicting..." : "Predict"}
                </button>
              </div>

              <FeatureSection
                title="Mean features (10)"
                subtitle="Average measurements"
                features={groups.mean}
                values={values}
                onChange={onChange}
                defaultOpen={true}
              />
              <FeatureSection
                title="SE features (10)"
                subtitle="Standard error measurements"
                features={groups.se}
                values={values}
                onChange={onChange}
              />
              <FeatureSection
                title="Worst features (10)"
                subtitle="Worst/largest measurements"
                features={groups.worst}
                values={values}
                onChange={onChange}
              />
            </form>
          </div>

          {/* Result */}
          <div className="lg:col-span-1">
            <div className="border border-slate-200 rounded-xl bg-white shadow-sm p-4">
              <h2 className="text-sm font-semibold text-slate-900">
                Prediction
              </h2>

              {!result && (
                <p className="text-sm text-slate-600 mt-2">
                  Submit the form to see the predicted label and probabilities.
                </p>
              )}

              {result?.error && (
                <div className="mt-3">
                  <div className="text-sm font-semibold text-rose-700">Error</div>
                  <pre className="text-xs bg-rose-50 text-rose-900 p-3 rounded-lg overflow-auto mt-2">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              )}

              {result && !result.error && (
                <div className="mt-3 space-y-2">
                  <div className="text-sm">
                    <span className="text-slate-600">Label: </span>
                    <span className="font-semibold text-slate-900">
                      {result.label}
                    </span>
                  </div>

                  <div className="text-sm text-slate-700">
                    <div>
                      P(malignant):{" "}
                      <span className="font-mono">
                        {result.probabilities.malignant.toFixed(4)}
                      </span>
                    </div>
                    <div>
                      P(benign):{" "}
                      <span className="font-mono">
                        {result.probabilities.benign.toFixed(4)}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 pt-2 border-t">
                    Demo only. Not medical advice.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="text-xs text-slate-400 mt-8">
          API: http://localhost:8000 · UI: http://localhost:5173
        </footer>
      </div>
    </div>
  );
}