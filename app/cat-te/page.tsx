import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Cát tê' };

export default function Page() {
  return <Game />;
}
