import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Ô ăn quan' };

export default function Page() {
  return <Game />;
}
