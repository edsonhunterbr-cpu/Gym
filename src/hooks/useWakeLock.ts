import { useState, useEffect, useRef, useCallback } from 'react';

export function useWakeLock(defaultEnabled = true) {
  const [isEnabled, setIsEnabled] = useState(defaultEnabled);
  const [isActive, setIsActive] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wakeLockRef = useRef<any>(null);

  const requestWakeLock = useCallback(async () => {
    if (!isEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const lock = await (navigator as any).wakeLock.request('screen');
        wakeLockRef.current = lock;
        setIsActive(true);
        lock.addEventListener('release', () => {
          setIsActive(false);
        });
      }
    } catch {
      setIsActive(false);
    }
  }, [isEnabled]);

  const releaseWakeLock = useCallback(async () => {
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch {
      // Ignora erro
    } finally {
      setIsActive(false);
    }
  }, []);

  useEffect(() => {
    if (isEnabled) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isEnabled) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseWakeLock();
    };
  }, [isEnabled, requestWakeLock, releaseWakeLock]);

  const toggleWakeLock = useCallback(() => {
    setIsEnabled((prev) => !prev);
  }, []);

  return {
    isWakeLockEnabled: isEnabled,
    isWakeLockActive: isActive,
    toggleWakeLock,
  };
}
