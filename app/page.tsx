import Link from 'next/link';

// Thêm game mới: tạo app/<slug>/page.tsx rồi khai báo ở đây.
const GAMES = [
  { slug: 'ca-ngua', name: 'Cờ cá ngựa', info: '2–4 người · một máy', icon: '🐴' },
  { slug: 'ti-phu', name: 'Cờ tỉ phú', info: '2–4 người · địa danh Việt Nam', icon: '🏠' },
  { slug: 'co-vua', name: 'Cờ vua', info: '2 người', icon: '♞' },
  { slug: 'co-tuong', name: 'Cờ tướng', info: '2 người', icon: '🀄' },
  { slug: 'tien-len', name: 'Tiến lên', info: '2–4 người', icon: '🃏' },
  { slug: 'bai-cao', name: 'Bài cào', info: '2–6 người · 3 lá', icon: '🎴' },
  { slug: 'xi-lat', name: 'Xì lát (xì dách)', info: '2–4 người · nặn bài', icon: '♠️' },
  { slug: 'phom', name: 'Phỏm (tá lả)', info: '2–4 người · ghép bộ', icon: '♣️' },
  { slug: 'mau-binh', name: 'Mậu binh', info: '2–4 người · xếp 3 chi', icon: '♦️' },
  { slug: 'cat-te', name: 'Cát tê', info: '2–6 người · 6 lá', icon: '♥️' },
  { slug: 'lieng', name: 'Liêng', info: '2–6 người · 3 lá, tố điểm', icon: '🎲' },
  { slug: 'xi-to', name: 'Xì tố', info: '2–6 người · tố điểm', icon: '🂠' },
  { slug: 'ma-soi', name: 'Ma sói', info: '5–18 người · đủ vai, máy làm quản trò', icon: '🐺' },
];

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
      <small className="version">Phiên bản {process.env.NEXT_PUBLIC_VERSION}</small>
    </main>
  );
}
