export const saveForOffline = async (onSaved: () => void) => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const alreadySaved = navigator.serviceWorker.controller !== null;
  try {
    await navigator.serviceWorker.register('/service-worker.js');
    if (matchMedia('(display-mode: standalone)').matches) await navigator.storage.persist();
    await navigator.serviceWorker.ready;
    if (!alreadySaved) onSaved();
  } catch (error) {
    console.warn('Offline copy unavailable', error);
  }
};
