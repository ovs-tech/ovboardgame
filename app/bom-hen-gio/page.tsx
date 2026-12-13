import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Bom hẹn giờ' };

export default function Page() {
  return <Game />;
}
