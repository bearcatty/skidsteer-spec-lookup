import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../data/loaders.json');

const loaders = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

export function listLoaders(filters = {}) {
  return loaders.filter((m) => {
    if (filters.brand && norm(m.brand) !== norm(filters.brand)) return false;
    if (filters.type && !norm(m.type).includes(norm(filters.type))) return false;
    if (filters.minRoc != null && m.rocLbs < Number(filters.minRoc)) return false;
    if (filters.maxWeight != null && m.weightLbs > Number(filters.maxWeight)) return false;
    if (filters.minFlow != null) {
      const maxFlow = Math.max(m.stdFlowGpm || 0, m.highFlowGpm || 0);
      if (maxFlow < Number(filters.minFlow)) return false;
    }
    return true;
  });
}

export function findLoader(query) {
  const q = norm(query);
  if (!q) return null;
  return (
    loaders.find((m) => norm(`${m.brand}${m.model}`) === q || norm(m.slug) === q || norm(m.model) === q) ||
    loaders.find((m) => {
      const hay = [m.brand, m.model, m.slug, ...(m.aliases || [])].map(norm).join(' ');
      return hay.includes(q);
    }) ||
    null
  );
}

export function compareLoaders(queryA, queryB) {
  const a = findLoader(queryA);
  const b = findLoader(queryB);
  if (!a || !b) return null;
  return {
    a,
    b,
    diff: {
      weightLbs: a.weightLbs - b.weightLbs,
      rocLbs: a.rocLbs - b.rocLbs,
      hp: Number((a.hp - b.hp).toFixed(1)),
      stdFlowGpm: Number((a.stdFlowGpm - b.stdFlowGpm).toFixed(1)),
    },
  };
}
