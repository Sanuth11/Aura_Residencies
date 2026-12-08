'use client';

import { useEffect, useState } from 'react';

let webGLAvailable: boolean | undefined;

function detectWebGLAvailability() {
  if (webGLAvailable !== undefined) return webGLAvailable;

  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    webGLAvailable = Boolean(context);
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch (error) {
    console.warn('[webgl] Could not initialize WebGL; showing static views instead.', error);
    webGLAvailable = false;
  }

  return webGLAvailable;
}

export function useWebGLAvailability() {
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    setAvailable(detectWebGLAvailability());
  }, []);

  return available;
}
