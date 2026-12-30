/** Small wishes about the drawing board, kept on this computer. They belong to no project. */
export const kept = (k: string, def: boolean): boolean => { try { const v = localStorage.getItem('fe.' + k); return v === null ? def : v === 'on' } catch { return def } }
export const keep = (k: string, on: boolean) => { try { localStorage.setItem('fe.' + k, on ? 'on' : 'off') } catch { /* only a wish */ } }
