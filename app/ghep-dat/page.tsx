import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Ghép đất' };

export default function Page() {
  return <Game />;
}
