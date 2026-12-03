function transaction(mode, operation) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('oquil-cms', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('drafts');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('drafts', mode);
      const request = operation(tx.objectStore('drafts'));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
export const loadDraft = () => transaction('readonly', store => store.get('site'));
export const saveDraft = draft => transaction('readwrite', store => store.put(draft, 'site'));
export const clearDraft = () => transaction('readwrite', store => store.delete('site'));

export async function convertImage(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/webp', .87);
    if (!data.startsWith('data:image/webp;')) throw Error('Este navegador não conseguiu gerar WebP.');
    const src = `assets/cms/${crypto.randomUUID()}.webp`;
    return { image: { src, width: canvas.width, height: canvas.height }, data };
  } finally {
    bitmap.close();
  }
}
