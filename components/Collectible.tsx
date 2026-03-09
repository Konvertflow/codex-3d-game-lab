import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Mesh } from 'three';

type CollectibleProps = {
  position: [number, number, number];
  collected: boolean;
};

export default function Collectible({ position, collected }: CollectibleProps) {
  const ref = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current || collected) return;
    ref.current.rotation.y += 0.03;
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2 + position[0]) * 0.15;
  });

  if (collected) return null;

  return (
    <mesh ref={ref} position={position} castShadow>
      <sphereGeometry args={[0.35, 24, 24]} />
      <meshStandardMaterial color="#ffe66d" emissive="#ffc300" emissiveIntensity={2.1} roughness={0.2} metalness={0.05} />
      <pointLight color="#ffd166" intensity={1.2} distance={4} />
    </mesh>
  );
}
