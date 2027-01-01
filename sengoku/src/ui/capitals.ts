// The cities on the map of the war (src/ui/warMap.ts), each with the mark of the side that had it at the end.
import type { Side } from '../sides';

export const CAPITALS: { name: string; at: [number, number]; side: Side; about: string; peoples?: string[] }[] = [
  { name: 'Kyoto', at: [35.01, 135.76], side: 'unifier', about: 'Kyoto\nThe capital, with the emperor in it, and now and then a shogun. Nobunaga marched in in 1568' },
  { name: 'Kiyosu', at: [35.22, 136.84], side: 'unifier', about: "Kiyosu\nNobunaga's castle in 1560, from which he rode out to Okehazama before daybreak" },
  { name: 'Sunpu', at: [34.98, 138.38], side: 'warlord', about: 'Sunpu\nThe seat of the Imagawa, today the city of Shizuoka. Tokugawa Ieyasu grew up here as a hostage, and came back to it when he was old' },
  { name: 'Hamamatsu', at: [34.71, 137.72], side: 'unifier', about: 'Hamamatsu\nThe castle of Tokugawa Ieyasu from 1570 on, and the only one that he ever ran back to' },
  { name: 'Kofu', at: [35.68, 138.57], side: 'warlord', about: 'Kofu\nThe seat of the Takeda, among the mountains: a house with a ditch. Shingen said that his men were his walls' },
];
