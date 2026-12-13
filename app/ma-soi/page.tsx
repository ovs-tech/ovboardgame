import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Ma sói' };

export default function Page() {
  return <Game />;
}
