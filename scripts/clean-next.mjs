import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
for (const name of ['.next', 'next-build']) {
  const dir = path.join(root, name);
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    console.log('Removido:', dir);
  } catch (e) {
    console.warn('Aviso ao remover', name + ':', e.message);
  }
}
