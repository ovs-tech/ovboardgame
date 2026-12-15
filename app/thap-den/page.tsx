import { tr } from '../../lib/i18n';
import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: tr('Thắp đèn') };

export default function Page() {
  return <Game />;
}
