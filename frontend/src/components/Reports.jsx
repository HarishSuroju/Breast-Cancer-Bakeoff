import { getLeaderboard, getMetrics } from "../utils/csv";


function Table({ data }) {
  if (!data || data.length === 0) return <div>No data</div>;
  const keys = Object.keys(data[0]);
  return (
    <table className="min-w-full border border-gray-300 mb-6">
      <thead>
        <tr>
          {keys.map((k) => (
            <th key={k} className="border px-2 py-1 bg-gray-100">{k}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i}>
            {keys.map((k) => (
              <td key={k} className="border px-2 py-1">{row[k]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}


import { useEffect, useState } from "react";

export default function Reports() {
  const [leaderboard, setLeaderboard] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([getLeaderboard(), getMetrics()]).then(([lb, met]) => {
      if (mounted) {
        setLeaderboard(lb);
        setMetrics(met);
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-2">Leaderboard</h2>
      {loading ? <div>Loading...</div> : <Table data={leaderboard} />}
      <h2 className="text-2xl font-bold mb-2">Metrics</h2>
      {loading ? <div>Loading...</div> : <Table data={metrics} />}
      <h2 className="text-2xl font-bold mb-2">ROC & PR Curves</h2>
      <div className="flex flex-wrap gap-4 mb-6">
        <img src="/figures/roc_curves.png" alt="ROC Curves" className="w-96 border" />
        <img src="/figures/pr_curves.png" alt="PR Curves" className="w-96 border" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Confusion Matrices</h2>
      <div className="flex flex-wrap gap-4">
        <div>
          <div className="font-semibold">Logistic Regression</div>
          <img src="/figures/cm_logreg.png" alt="LogReg CM" className="w-64 border" />
        </div>
        <div>
          <div className="font-semibold">GaussianNB</div>
          <img src="/figures/cm_gnb.png" alt="GNB CM" className="w-64 border" />
        </div>
        <div>
          <div className="font-semibold">KNN</div>
          <img src="/figures/cm_knn.png" alt="KNN CM" className="w-64 border" />
        </div>
        <div>
          <div className="font-semibold">SVM RBF</div>
          <img src="/figures/cm_svm_rbf.png" alt="SVM RBF CM" className="w-64 border" />
        </div>
        <div>
          <div className="font-semibold">Decision Tree</div>
          <img src="/figures/cm_tree.png" alt="Tree CM" className="w-64 border" />
        </div>
      </div>
    </div>
  );
}
