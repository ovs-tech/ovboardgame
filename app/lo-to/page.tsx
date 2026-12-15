import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Lô tô' };

export default function Page() {
  return <Game />;
}
