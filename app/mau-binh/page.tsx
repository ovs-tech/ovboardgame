import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Mậu binh' };

export default function Page() {
  return <Game />;
}
