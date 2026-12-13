import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Thắp đèn' };

export default function Page() {
  return <Game />;
}
