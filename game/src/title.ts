// What this game is called, and what it says about itself.

import type { GameTitle } from '@core/war/title';
import { TITLE as ANCIENT } from '../../macedon/src/title';
import { TITLE as CIVIL } from '../../uncivil/src/title';

export const TITLE: GameTitle = {
  name: '(Un)Civilisation',
  file: 'uncivilisation',
  // what was saved in either of the two games it was made of is played on here
  files: [ANCIENT.file, CIVIL.file],
  tagline: '2,200 years of bad manners and thumping your neighbours.',
  credits: 'Leaders and units are historical; dialog is dramatized. Maps, soldiers and portraits made with PixelLab. Newspaper pictures from Wikimedia Commons.',
  address: CIVIL.address,
};
