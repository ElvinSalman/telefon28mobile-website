/** Compare user-entered labels without changing stored display values. */
export function normalizeSearch(value: string) {
  return value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase().replace(/\u0307/g, '');
}

export function storageKey(value: string) {
  const compact = normalizeSearch(value).replace(/\s+/g, '');
  return compact.replace(/^(\d+)(?:gb)?\/(\d+(?:\.\d+)?)(gb|tb)$/, '$1gb/$2$3');
}

export function uniqueOptions(values: string[], current = '') {
  const options = new Map<string, string>();
  for (const value of [current, ...values]) {
    const key = normalizeSearch(value);
    if (key && !options.has(key)) options.set(key, value);
  }
  return [...options.values()].sort((a, b) => a.localeCompare(b, undefined, {numeric: true, sensitivity: 'base'}));
}

function storageSize(value: string) {
  // A RAM/storage representation sorts by its storage part, without merging RAM variants.
  const match = storageKey(value).match(/(?:^|\/)(\d+(?:\.\d+)?)(gb|tb)$/);
  return match ? Number(match[1]) * (match[2] === 'tb' ? 1024 : 1) : Infinity;
}

export function storageOptions(values: string[], current = '') {
  const options = new Map<string, string>();
  for (const value of [current, ...values]) {
    const key = storageKey(value);
    if (key && !options.has(key)) options.set(key, value);
  }
  return [...options.values()].sort((a, b) => {
    const order = storageSize(a) - storageSize(b);
    return (Number.isNaN(order) ? 0 : order) || a.localeCompare(b, undefined, {numeric: true, sensitivity: 'base'});
  });
}
