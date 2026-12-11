import type { Valuation } from './calculators';
import { normalizeSearch, storageKey, storageOptions } from './selection-options';

export type TradeModel = {
  key: string;
  label: string;
  brand: string;
  model: string;
  records: Valuation[];
};

export function tradeModels(values: Valuation[]): TradeModel[] {
  const groups = new Map<string, TradeModel>();
  for (const record of values) {
    if (!record.active || !Number.isFinite(record.value) || record.value < 0) continue;
    const key = JSON.stringify([normalizeSearch(record.brand), normalizeSearch(record.model)]);
    const existing = groups.get(key);
    if (existing) existing.records.push(record);
    else groups.set(key, { key, label: `${record.brand} · ${record.model}`, brand: record.brand, model: record.model, records: [record] });
  }
  return [...groups.values()];
}

export function searchTradeModels(models: TradeModel[], query: string): TradeModel[] {
  const needle = normalizeSearch(query).replace(/\s*·\s*/g, ' ');
  const score = (group: TradeModel) => {
    const model = normalizeSearch(group.model);
    const combined = normalizeSearch(`${group.brand} ${group.model}`);
    if (!needle || model === needle || combined === needle) return 0;
    if (model.startsWith(needle)) return 1;
    if (combined.startsWith(needle)) return 2;
    if (model.includes(needle) || combined.includes(needle)) return 3;
    return 4;
  };
  return models.filter(group => score(group) < 4).sort((a, b) => score(a) - score(b) || a.label.localeCompare(b.label));
}

export function modelStorageRecords(model?: TradeModel): Valuation[] {
  if (!model) return [];
  // Keep a real configured record, including its original ID and stored value.
  // Equivalent display capacities share one option; no valuation is synthesized.
  const unique = new Map<string, Valuation>();
  for (const record of model.records) {
    const key = storageKey(record.storage);
    if (!unique.has(key)) unique.set(key, record);
  }
  return storageOptions([...unique.values()].map(v => v.storage)).map(value => unique.get(storageKey(value))!);
}
