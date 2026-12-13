import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Cờ mua đất' };

export default function Page() {
  return <Game />;
}
