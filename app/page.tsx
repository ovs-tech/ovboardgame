import Link from 'next/link';

// Thêm game mới: tạo app/<slug>/page.tsx rồi khai báo ở đây.
const GAMES = [{ slug: 'ca-ngua', name: 'Cờ cá ngựa', info: '2–4 người · một máy', icon: '🐴' }];

export default function Home() {
  return (
    <main className="screen">
      <h1>OV Board Game</h1>
      {GAMES.map((g) => (
        <Link key={g.slug} href={`/${g.slug}/`} className="card">
          <span className="card-icon">{g.icon}</span>
          <span>
            <strong>{g.name}</strong>
            <small>{g.info}</small>
          </span>
        </Link>
      ))}
    </main>
  );
}
