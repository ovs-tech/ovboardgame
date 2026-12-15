import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Phố chợ' };

export default function Page() {
  return <Game />;
}
