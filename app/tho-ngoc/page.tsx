import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Thợ ngọc' };

export default function Page() {
  return <Game />;
}
