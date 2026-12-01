const KEY = 'noctiluca.machine.drafts.v1';
type Drafts = Record<string, string>;
const read = (): Drafts => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };

/** Unfinished code per part, kept on the device so leaving a part never loses work. Cleared when the part comes online. */
export const loadDraft = (id: string): string | null => (typeof read()[id] === 'string' ? read()[id] : null);
export function saveDraft(id: string, code: string): void { try { const d = read(); d[id] = code; localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode or quota */ } }
export function clearDraft(id: string): void { try { const d = read(); delete d[id]; localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } }
