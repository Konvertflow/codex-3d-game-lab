import Head from 'next/head';
import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      <Head>
        <title>Codex 3D Game Lab</title>
      </Head>
      <main className="home">
        <h1>Codex 3D Game Lab</h1>
        <p>
          This demo showcases a lightweight third-person 3D mini-game built with Next.js and react-three-fiber.
          Collect every glowing orb on the floating island to win.
        </p>
        <Link href="/play" className="playButton">
          Play the Game
        </Link>
      </main>
    </>
  );
}
