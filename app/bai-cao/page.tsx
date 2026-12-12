import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Bài cào' };

export default function Page() {
  return <Game />;
}
