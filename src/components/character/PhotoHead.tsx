import React, { useEffect, useState } from 'react';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';

interface PhotoHeadProps {
  imageSrc: string;
  borderColor: string;
  radius?: number;
}

/**
 * Renders a circular real-photo head sticker (Kiểu 2) that faces the camera
 * with a clean border ring and center-cropped square UV aspect ratio.
 */
export const PhotoHead: React.FC<PhotoHeadProps> = ({
  imageSrc,
  borderColor,
  radius = 0.29,
}) => {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let mounted = true;
    let createdTex: THREE.CanvasTexture | null = null;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!mounted) return;
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Center-crop to square so portrait/landscape photos never stretch
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      createdTex = tex;
      setTexture(tex);
    };
    img.src = imageSrc;

    return () => {
      mounted = false;
      if (createdTex) {
        createdTex.dispose();
      }
    };
  }, [imageSrc]);

  return (
    <group position={[0, 0.31, 0]}>
      <Billboard follow lockX={false} lockY={false} lockZ={false}>
        {/* Outer colored frame ring */}
        <mesh position={[0, 0, -0.002]}>
          <circleGeometry args={[radius + 0.032, 36]} />
          <meshBasicMaterial color={borderColor} side={THREE.DoubleSide} />
        </mesh>

        {/* Crisp white sticker border */}
        <mesh position={[0, 0, -0.001]}>
          <circleGeometry args={[radius + 0.016, 36]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>

        {/* Real photo face */}
        <mesh position={[0, 0, 0.001]}>
          <circleGeometry args={[radius, 36]} />
          {texture ? (
            <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
          ) : (
            <meshBasicMaterial color="#ffe9d9" side={THREE.DoubleSide} />
          )}
        </mesh>
      </Billboard>
    </group>
  );
};

export default PhotoHead;
