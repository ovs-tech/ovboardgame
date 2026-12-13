import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Đấu súng miền biên' };

export default function Page() {
  return <Game />;
}
