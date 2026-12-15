import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Mâm cơm nhà' };

export default function Page() {
  return <Game />;
}
