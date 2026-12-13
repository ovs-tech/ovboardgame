import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Rút gỗ' };

export default function Page() {
  return <Game />;
}
