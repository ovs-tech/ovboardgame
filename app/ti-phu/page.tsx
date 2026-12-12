import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Cờ tỉ phú' };

export default function Page() {
  return <Game />;
}
