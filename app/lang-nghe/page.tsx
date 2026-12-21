import { tr } from '../../lib/i18n';
import type { Metadata } from 'next';
import { Game } from './game';

export const metadata: Metadata = { title: tr('Làng nghề') };

export default function Page() {
  return <Game />;
}
