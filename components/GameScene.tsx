import { OrbitControls, Sky } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { MutableRefObject, useMemo, useRef, useState } from 'react';
import { Group, Vector3 } from 'three';
import Collectible from './Collectible';
import Player from './Player';

const ORB_POSITIONS: [number, number, number][] = [
  [-5, 1.7, -4],
  [-1.5, 1.8, 3],
  [3, 1.7, -2.5],
  [5, 1.7, 4],
  [0, 2, 0]
];

function Ground() {
  const cloudRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (cloudRef.current) cloudRef.current.rotation.y += delta * 0.05;
  });

  return (
    <>
      <mesh receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[10, 13, 2.5, 48]} />
        <meshStandardMaterial color="#2f9e44" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, -1.7, 0]}>
        <cylinderGeometry args={[13, 3.5, 2, 48]} />
        <meshStandardMaterial color="#8d6e63" roughness={1} />
      </mesh>
      <group ref={cloudRef} position={[0, 0.4, 0]}>
        {[[-8, -8], [-7.2, 6.8], [8.5, -4], [6.8, 8.2]].map(([x, z]) => (
          <mesh key={`${x}-${z}`} position={[x, 0, z]}>
            <sphereGeometry args={[0.55, 20, 20]} />
            <meshStandardMaterial color="#74c0fc" emissive="#4dabf7" emissiveIntensity={0.45} />
          </mesh>
        ))}
      </group>
    </>
  );
}

type WorldProps = {
  collected: boolean[];
  onCollect: (index: number) => void;
  won: boolean;
  playerPosition: MutableRefObject<Vector3>;
  playerResetKey: number;
};

function World({ collected, onCollect, won, playerPosition, playerResetKey }: WorldProps) {
  useFrame(() => {
    if (won) return;
    ORB_POSITIONS.forEach((position, index) => {
      if (collected[index]) return;
      const dx = playerPosition.current.x - position[0];
      const dz = playerPosition.current.z - position[2];
      if (Math.hypot(dx, dz) < 1) onCollect(index);
    });
  });

  return (
    <>
      <Ground />
      <Player key={playerResetKey} positionRef={playerPosition} disabled={won} />
      {ORB_POSITIONS.map((position, index) => (
        <Collectible key={index} position={position} collected={collected[index]} />
      ))}
      <OrbitControls enablePan={false} enableRotate={false} enableZoom={false} />
    </>
  );
}

export default function GameScene() {
  const [collected, setCollected] = useState<boolean[]>(() => ORB_POSITIONS.map(() => false));
  const [playerResetKey, setPlayerResetKey] = useState(0);
  const playerPosition = useRef(new Vector3(0, 1, 0));

  const score = useMemo(() => collected.filter(Boolean).length, [collected]);
  const won = score === ORB_POSITIONS.length;

  const handleCollect = (index: number) => {
    setCollected((prev) => (prev[index] ? prev : prev.map((value, orbIndex) => (orbIndex === index ? true : value))));
  };

  const handleRestart = () => {
    setCollected(ORB_POSITIONS.map(() => false));
    playerPosition.current.set(0, 1, 0);
    setPlayerResetKey((prev) => prev + 1);
  };

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      <Canvas shadows camera={{ position: [0, 4.5, 8], fov: 52 }}>
        <color attach="background" args={['#a5d8ff']} />
        <fog attach="fog" args={['#a5d8ff', 15, 34]} />
        <Sky sunPosition={[12, 7, 5]} turbidity={8} rayleigh={0.4} />
        <ambientLight intensity={0.35} />
        <directionalLight castShadow intensity={1.2} position={[8, 14, 10]} shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
        <World collected={collected} onCollect={handleCollect} won={won} playerPosition={playerPosition} playerResetKey={playerResetKey} />
      </Canvas>

      <div style={{ position: 'absolute', top: 20, left: 20, padding: '12px 16px', borderRadius: 10, background: 'rgba(10, 14, 20, 0.65)', color: '#fff', fontFamily: 'system-ui, sans-serif', minWidth: 200 }}>
        <div style={{ fontSize: 22, fontWeight: 700 }}>Score: {score} / {ORB_POSITIONS.length}</div>
        {won && (
          <div style={{ marginTop: 8 }}>
            <div style={{ color: '#ffd43b', fontWeight: 700, fontSize: 20 }}>You Win 🎉</div>
            <button onClick={handleRestart} style={{ marginTop: 8, border: 'none', borderRadius: 8, padding: '10px 14px', fontWeight: 700, background: '#228be6', color: '#fff', cursor: 'pointer' }}>
              Restart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
