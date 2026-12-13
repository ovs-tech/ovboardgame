import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: 'Đảo khai hoang' };

export default function Page() {
  return <Game />;
}
