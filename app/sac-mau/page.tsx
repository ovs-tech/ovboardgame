import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Bài sắc màu' };

export default function Page() {
  return <Game />;
}
