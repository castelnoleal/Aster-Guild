const key='aster-guild-vesper-higher-models';
let models: string[] | undefined;
export function vesperHigherModels(): readonly string[] {
  if (!models) {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key) || '[]');
      models = Array.isArray(data) ? data.filter((s):s is string=>typeof s==='string').slice(0,60) : [];
    } catch { models=[]; }
  }
  return models;
}
export function setVesperHigherModel(model: string, higher: boolean) {
  if (!model) return;
  const next = new Set(vesperHigherModels());
  if(higher) next.add(model); else next.delete(model);
  models=[...next].slice(-60);
  try { localStorage.setItem(key,JSON.stringify(models)); } catch { /* session still works */ }
}
