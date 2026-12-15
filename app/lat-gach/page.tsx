import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Lát gạch' };

export default function Page() {
  return <Game />;
}
