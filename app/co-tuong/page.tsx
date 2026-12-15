import { tr } from '../../lib/i18n';
import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: tr('Cờ tướng') };

export default function Page() {
  return <Game />;
}
