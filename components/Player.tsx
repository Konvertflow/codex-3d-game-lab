import { useFrame, useThree } from '@react-three/fiber';
import { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { Group, Vector3 } from 'three';

const MOVE_SPEED = 6;
const TURN_SMOOTHING = 10;
const CAMERA_OFFSET = new Vector3(0, 4.5, 7);

type PlayerProps = {
  positionRef: MutableRefObject<Vector3>;
  disabled: boolean;
};

export default function Player({ positionRef, disabled }: PlayerProps) {
  const playerRef = useRef<Group>(null);
  const { camera } = useThree();
  const [pressed, setPressed] = useState<Record<string, boolean>>({});

  const forwardKeys = useMemo(() => ['w', 'arrowup'], []);
  const backKeys = useMemo(() => ['s', 'arrowdown'], []);
  const leftKeys = useMemo(() => ['a', 'arrowleft'], []);
  const rightKeys = useMemo(() => ['d', 'arrowright'], []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      setPressed((prev) => ({ ...prev, [event.key.toLowerCase()]: true }));
    };

    const onKeyUp = (event: KeyboardEvent) => {
      setPressed((prev) => ({ ...prev, [event.key.toLowerCase()]: false }));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    if (!playerRef.current) return;

    const moveX = (rightKeys.some((k) => pressed[k]) ? 1 : 0) - (leftKeys.some((k) => pressed[k]) ? 1 : 0);
    const moveZ = (backKeys.some((k) => pressed[k]) ? 1 : 0) - (forwardKeys.some((k) => pressed[k]) ? 1 : 0);

    const move = new Vector3(moveX, 0, moveZ);
    if (!disabled && move.lengthSq() > 0) {
      move.normalize().multiplyScalar(MOVE_SPEED * delta);
      playerRef.current.position.add(move);
      playerRef.current.position.x = Math.max(-8, Math.min(8, playerRef.current.position.x));
      playerRef.current.position.z = Math.max(-8, Math.min(8, playerRef.current.position.z));

      const targetRotation = Math.atan2(move.x, move.z);
      playerRef.current.rotation.y += (targetRotation - playerRef.current.rotation.y) * Math.min(1, TURN_SMOOTHING * delta);
    }

    positionRef.current.copy(playerRef.current.position);

    const cameraTarget = playerRef.current.position.clone().add(CAMERA_OFFSET);
    camera.position.lerp(cameraTarget, 1 - Math.pow(0.001, delta));
    camera.lookAt(playerRef.current.position.x, playerRef.current.position.y + 1, playerRef.current.position.z);
  });

  return (
    <group ref={playerRef} position={[0, 1, 0]} castShadow>
      <mesh castShadow>
        <capsuleGeometry args={[0.45, 1, 8, 16]} />
        <meshStandardMaterial color="#69db7c" roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.1, 0.35]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#94d2bd" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}
