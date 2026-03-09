import dynamic from 'next/dynamic';
import Head from 'next/head';

const GameScene = dynamic(() => import('@/components/GameScene'), { ssr: false });

export default function PlayPage() {
  return (
    <>
      <Head>
        <title>Play | Codex 3D Game Lab</title>
      </Head>
      <GameScene />
    </>
  );
}
