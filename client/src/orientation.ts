// The game is built for portrait only. Touch phones are asked to stay in portrait. Browsers allow an
// orientation lock only in fullscreen, so the first tap on a phone enters fullscreen and then locks.
// Browsers that do not support this are left alone. The rotate notice in index.css covers them.

type LockableOrientation = ScreenOrientation & {
  lock(orientation: 'portrait'): Promise<void>;
};

export function lockPortraitOnFirstTap(): void {
  if (!window.matchMedia('(pointer: coarse)').matches) return;

  const lock = async (): Promise<void> => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      const orientation = screen.orientation as LockableOrientation | undefined;
      await orientation?.lock('portrait');
    } catch {
      // Refused or unsupported. Nothing else to do.
    }
  };

  window.addEventListener('pointerdown', () => void lock(), { once: true });
}
