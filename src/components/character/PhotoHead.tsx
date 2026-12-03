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
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let mounted = true;
    let loadedTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      imageSrc,
      (tex) => {
        if (!mounted) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.width > 0 && img.height > 0) {
          const aspect = img.width / img.height;
          if (aspect < 1) {
            // Portrait photo: crop vertically around the center
            tex.repeat.set(1, aspect);
            tex.offset.set(0, (1 - aspect) / 2);
          } else if (aspect > 1) {
            // Landscape photo: crop horizontally around the center
            const inv = 1 / aspect;
            tex.repeat.set(inv, 1);
            tex.offset.set((1 - inv) / 2, 0);
          }
        }
        tex.needsUpdate = true;
        loadedTex = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        if (mounted) setTexture(null);
      }
    );

    return () => {
      mounted = false;
      if (loadedTex) {
        loadedTex.dispose();
      }
    };
  }, [imageSrc]);

  return (
    <group position={[0, 0.31, 0]}>
      <Billboard follow lockX={false} lockY={false} lockZ={false}>
        {/* Outer colored frame ring */}
        <mesh position={[0, 0, -0.002]}>
          <circleGeometry args={[radius + 0.032, 36]} />
          <meshBasicMaterial color={borderColor} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>

        {/* Crisp white sticker border */}
        <mesh position={[0, 0, -0.001]}>
          <circleGeometry args={[radius + 0.016, 36]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} toneMapped={false} />
        </mesh>

        {/* Real photo face (key forces shader recompile when texture arrives) */}
        <mesh position={[0, 0, 0.002]}>
          <circleGeometry args={[radius, 36]} />
          {texture ? (
            <meshBasicMaterial
              key="photo-loaded"
              map={texture}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          ) : (
            <meshBasicMaterial
              key="photo-loading"
              color="#ffe9d9"
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          )}
        </mesh>
      </Billboard>
    </group>
  );
};

export default PhotoHead;
