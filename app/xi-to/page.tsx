import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Xì tố' };

export default function Page() {
  return <Game />;
}
