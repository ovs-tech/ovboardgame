import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Nội gián' };

export default function Page() {
  return <Game />;
}
