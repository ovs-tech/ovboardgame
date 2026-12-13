import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Mật thám' };

export default function Page() {
  return <Game />;
}
