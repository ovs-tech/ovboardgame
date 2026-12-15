import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Giữ ải' };

export default function Page() {
  return <Game />;
}
