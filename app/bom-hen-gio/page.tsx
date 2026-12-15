import { tr } from '../../lib/i18n';
import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: tr('Bom hẹn giờ') };

export default function Page() {
  return <Game />;
}
