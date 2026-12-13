import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Liêng' };

export default function Page() {
  return <Game />;
}
