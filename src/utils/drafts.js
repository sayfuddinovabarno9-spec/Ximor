const PREFIX = 'ximor_draft:';

export function loadDraft(key) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) || null;
  } catch {
    return null;
  }
}

export function clearDraft(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch { /* storage is blocked */ }
}

export function saveDraft(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Pictures can exceed the browser's storage limit; the text matters most.
    if (!value?.images?.length) return;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify({ ...value, images: [] }));
    } catch { /* storage is full or blocked */ }
  }
}
