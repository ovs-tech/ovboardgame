import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Bắn thuyền' };

export default function Page() {
  return <Game />;
}
