import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { auth, isUnauthenticated } from './api';

export function useSessionActivity(enabled: boolean, loginPath: string) {
  const navigate = useNavigate();
  const latest = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    function activity() {
      const now = Date.now();
      if (now - latest.current < 15000) return;
      latest.current = now;
      void auth.activity().catch(error => {
        if (isUnauthenticated(error)) navigate(loginPath, { replace: true });
      });
    }
    window.addEventListener('pointerdown', activity);
    window.addEventListener('keydown', activity);
    return () => {
      window.removeEventListener('pointerdown', activity);
      window.removeEventListener('keydown', activity);
    };
  }, [enabled, loginPath, navigate]);
}
