import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Tiến lên' };

export default function Page() {
  return <Game />;
}
