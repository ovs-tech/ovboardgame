import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Cờ cá ngựa' };

export default function Page() {
  return <Game />;
}
