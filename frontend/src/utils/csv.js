
export async function getLeaderboard() {
  const res = await fetch("/leaderboard.csv");
  const text = await res.text();
  return parseCSV(text);
}

export async function getMetrics() {
  const res = await fetch("/metrics.csv");
  const text = await res.text();
  return parseCSV(text);
}

export function parseCSV(csv) {
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  const keys = header.split(',');
  return rows.map(row => {
    const values = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current);
    const obj = {};
    keys.forEach((k, i) => (obj[k] = values[i]));
    return obj;
  });
}
