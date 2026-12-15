import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Cờ caro' };

export default function Page() {
  return <Game />;
}
