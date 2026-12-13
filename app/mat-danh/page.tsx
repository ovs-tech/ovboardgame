import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Mật danh' };

export default function Page() {
  return <Game />;
}
