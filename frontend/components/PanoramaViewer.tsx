'use client';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useMemo } from 'react';
import styles from './WebGLFallback.module.css';
import { useWebGLAvailability } from './useWebGLAvailability';

function PanoramaSphere({ src }: { src: string }) {
  const source = useLoader(THREE.TextureLoader, src);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = source.image.width;
    canvas.height = source.image.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to create panorama texture canvas.');
    context.drawImage(source.image, 0, 0);

    const panorama = new THREE.CanvasTexture(canvas);
    panorama.colorSpace = THREE.SRGBColorSpace;
    return panorama;
  }, [source]);

  return <mesh>
    <sphereGeometry args={[30, 64, 48]} />
    <meshBasicMaterial map={texture} side={THREE.BackSide} />
  </mesh>;
}
export default function PanoramaViewer({ src }: { src: string }) {
  const webGLAvailable = useWebGLAvailability();

  if (webGLAvailable === null) return null;
  if (!webGLAvailable) {
    return <div
      aria-label="Static room panorama; interactive view is unavailable without WebGL"
      className={styles.panoramaFallback}
      role="img"
      style={{ backgroundImage: `url("${src}")` }}
    />;
  }

  return <Canvas camera={{ position: [0, 0, 0.1], fov: 75 }}>
    <PanoramaSphere src={src} />
    <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={-0.35} minPolarAngle={0.25} maxPolarAngle={Math.PI - 0.25} />
  </Canvas>;
}
