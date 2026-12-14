import { LanguageMode, Project } from '../types/project';

export interface LanguageMeta {
  id: LanguageMode;
  label: string;
  shortLabel: string;
  executable: boolean;
  executionMode: 'iframe' | 'worker' | 'markdown' | 'json' | 'none';
  executionNote?: string;
  fileExtension: string;
  supportsFormatting: boolean;
}

export const LANGUAGES: Record<LanguageMode, LanguageMeta> = {
  web: {
    id: 'web',
    label: 'Web (HTML/CSS/JS)',
    shortLabel: 'Web',
    executable: true,
    executionMode: 'iframe',
    fileExtension: 'html',
    supportsFormatting: true,
  },
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    shortLabel: 'JS',
    executable: true,
    executionMode: 'worker',
    fileExtension: 'js',
    supportsFormatting: true,
  },
  typescript: {
    id: 'typescript',
    label: 'TypeScript',
    shortLabel: 'TS',
    executable: true,
    executionMode: 'worker',
    fileExtension: 'ts',
    supportsFormatting: true,
  },
  html: {
    id: 'html',
    label: 'HTML',
    shortLabel: 'HTML',
    executable: true,
    executionMode: 'iframe',
    fileExtension: 'html',
    supportsFormatting: true,
  },
  css: {
    id: 'css',
    label: 'CSS',
    shortLabel: 'CSS',
    executable: true,
    executionMode: 'iframe',
    fileExtension: 'css',
    supportsFormatting: true,
  },
  json: {
    id: 'json',
    label: 'JSON',
    shortLabel: 'JSON',
    executable: true,
    executionMode: 'json',
    fileExtension: 'json',
    supportsFormatting: true,
  },
  markdown: {
    id: 'markdown',
    label: 'Markdown',
    shortLabel: 'MD',
    executable: true,
    executionMode: 'markdown',
    fileExtension: 'md',
    supportsFormatting: true,
  },
  python: {
    id: 'python',
    label: 'Python',
    shortLabel: 'PY',
    executable: false,
    executionMode: 'none',
    executionNote: 'Syntax highlighting only — no browser Python runtime attached.',
    fileExtension: 'py',
    supportsFormatting: false,
  },
  sql: {
    id: 'sql',
    label: 'SQL',
    shortLabel: 'SQL',
    executable: false,
    executionMode: 'none',
    executionNote: 'Syntax highlighting only — no database engine attached.',
    fileExtension: 'sql',
    supportsFormatting: false,
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = Object.values(LANGUAGES);

export const STARTER_WEB = {
  html: `<div class="app">
  <h1>Interactive Counter</h1>
  <p class="subtitle">Edit HTML, CSS, and JavaScript, then click <strong>Run</strong>.</p>
  <div class="counter-card">
    <button id="dec" aria-label="Decrement">-</button>
    <span id="count">0</span>
    <button id="inc" aria-label="Increment">+</button>
  </div>
</div>`,
  css: `:root {
  font-family: Inter, system-ui, sans-serif;
  color: #e6edf3;
  background: #0d1117;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
}

.app {
  text-align: center;
  padding: 2rem;
}

.subtitle {
  color: #8b949e;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.counter-card {
  display: inline-flex;
  align-items: center;
  gap: 1.25rem;
  padding: 0.75rem 1.25rem;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 10px;
}

button {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  border: 1px solid #30363d;
  background: #21262d;
  color: #e6edf3;
  font-size: 1.1rem;
  cursor: pointer;
}

button:hover {
  background: #30363d;
}

#count {
  font-size: 1.4rem;
  font-weight: 600;
  min-width: 2ch;
}`,
  javascript: `const countEl = document.getElementById('count');
const incBtn = document.getElementById('inc');
const decBtn = document.getElementById('dec');

let count = 0;

function render() {
  countEl.textContent = String(count);
  console.log('Counter updated:', count);
}

incBtn.addEventListener('click', () => {
  count += 1;
  render();
});

decBtn.addEventListener('click', () => {
  count -= 1;
  render();
});

console.info('Web playground ready!');`,
};

export const STARTER_CODE: Record<LanguageMode, string> = {
  web: '',
  javascript: `// Technical Interview Practice — Two Sum
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}

console.log('Result:', twoSum([2, 7, 11, 15], 9));
console.table([
  { input: '[2, 7, 11, 15], 9', output: JSON.stringify(twoSum([2, 7, 11, 15], 9)) },
  { input: '[3, 2, 4], 6', output: JSON.stringify(twoSum([3, 2, 4], 6)) },
]);`,
  typescript: `// TypeScript Practice — LRU Cache
interface NodeEntry<K, V> {
  key: K;
  value: V;
}

class LRUCache<K, V> {
  private capacity: number;
  private map = new Map<K, NodeEntry<K, V>>();

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: K): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  put(key: K, value: V): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.capacity) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) this.map.delete(oldestKey);
    }
    this.map.set(key, { key, value });
  }
}

const cache = new LRUCache<string, number>(2);
cache.put('a', 1);
cache.put('b', 2);
console.log('get a:', cache.get('a'));
cache.put('c', 3); // evicts 'b'
console.log('get b:', cache.get('b'));`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: system-ui, sans-serif; padding: 2rem; background: #0d1117; color: #e6edf3; }
    .badge { display: inline-block; padding: 0.25rem 0.6rem; border-radius: 999px; background: #1f6feb33; color: #58a6ff; font-size: 12px; }
  </style>
</head>
<body>
  <span class="badge">HTML5</span>
  <h1>Hello from HTML Playground</h1>
  <p>Write semantic HTML and click Run to preview.</p>
</body>
</html>`,
  css: `/* CSS Preview — renders against a sample card */
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0d1117;
  font-family: Inter, system-ui, sans-serif;
  color: #e6edf3;
}

.preview-card {
  padding: 1.5rem 2rem;
  border-radius: 12px;
  background: #161b22;
  border: 1px solid #30363d;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
}

.preview-card h2 {
  margin: 0 0 0.5rem;
  color: #58a6ff;
}`,
  json: `{
  "name": "interview-prep",
  "version": "1.0.0",
  "topics": ["arrays", "graphs", "dynamic-programming"],
  "config": {
    "strict": true,
    "target": "ES2022"
  }
}`,
  markdown: `# System Design Notes

## Key Principles
- **Scalability**: Horizontal vs vertical scaling
- **Reliability**: Fault tolerance & graceful degradation
- **Latency**: Caching, CDNs, and read replicas

\`\`\`ts
function binarySearch(arr: number[], target: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
\`\`\``,
  python: `# Python (Edit & Study Mode)
def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
  sql: `-- SQL (Edit & Study Mode)
SELECT
  d.name AS department,
  e.name AS employee,
  e.salary,
  DENSE_RANK() OVER (PARTITION BY d.id ORDER BY e.salary DESC) AS salary_rank
FROM employees e
JOIN departments d ON e.department_id = d.id
WHERE e.active = TRUE;`,
};

export function createNewProject(
  language: LanguageMode = 'javascript',
  name?: string,
): Project {
  const now = new Date().toISOString();
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `proj_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  return {
    id,
    name: name?.trim() || (language === 'web' ? 'Untitled Web Project' : `Untitled ${LANGUAGES[language].shortLabel}`),
    description: '',
    language,
    html: language === 'web' ? STARTER_WEB.html : '',
    css: language === 'web' ? STARTER_WEB.css : '',
    javascript: language === 'web' ? STARTER_WEB.javascript : '',
    code: language === 'web' ? '' : STARTER_CODE[language],
    createdAt: now,
    updatedAt: now,
    isFavorite: false,
  };
}
