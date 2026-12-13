import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Tranh mộng' };

export default function Page() {
  return <Game />;
}
