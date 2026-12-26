export const createScreenLock = () => {
  let wanted = false,
    lock: WakeLockSentinel | null = null;
  const update = async () => {
    if (!('wakeLock' in navigator)) return;
    if (!wanted) {
      await lock?.release();
      lock = null;
      return;
    }
    if (document.hidden || (lock && !lock.released)) return;
    try {
      lock = await navigator.wakeLock.request('screen');
      if (!wanted) await update();
    } catch {
      lock = null;
    }
  };
  document.addEventListener('visibilitychange', update);
  return (next: boolean) => {
    if (next === wanted) return;
    wanted = next;
    void update();
  };
};
