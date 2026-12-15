import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Kỳ quan' };

export default function Page() {
  return <Game />;
}
