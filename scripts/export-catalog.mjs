import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../src/data/categories.js';
import { TOOLS_REGISTRY } from '../src/data/toolsRegistry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../public');
fs.mkdirSync(outDir, { recursive: true });

const payload = {
  updatedAt: new Date().toISOString(),
  categoryCount: CATEGORIES.length,
  toolCount: TOOLS_REGISTRY.length,
  categories: CATEGORIES,
  tools: TOOLS_REGISTRY,
};

const outPath = path.join(outDir, 'catalog.json');
fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');
console.log(`Exported ${payload.categoryCount} categories & ${payload.toolCount} tools -> public/catalog.json`);
