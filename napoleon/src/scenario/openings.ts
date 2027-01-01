// The moving pictures that open the campaigns (src/ui/interlude.ts): what has happened, and who is on the road.

import { line, ride, type Shot } from '@core/ui/storyShots';

export const OPENINGS: Record<string, Shot[]> = {
  napoleon: [
    { place: 'paris', text: 'France has got rid of its king, and is at war with nearly everybody who still has one.', columns: [line(1, 9, 'france/fusilier')] },
    { place: 'alpine-road', text: 'Its smallest army is the one in Italy. In 1796 it has no shoes, no pay, and a new general. He is twenty-six, very thin, and speaks French with an accent.', columns: [line(1, 9, 'france/fusilier')] },
    { place: 'paris', text: 'The government hopes that General Bonaparte will keep the Austrians busy, and send money. It does not expect him back in Paris. In three years he will be running it.', columns: [ride(1, 4, 'france/hussar')], with: ['night'] },
  ],
  coalition: [
    { place: 'paris', text: 'Paris, 1793. The French have cut off the head of their king. The other kings of Europe take it personally.', columns: [line(1, 8, 'france/fusilier')], with: ['rain'] },
    { place: 'alpine-road', text: 'Austria has sent one army after another over the Alps into Italy. A young General Bonaparte has sent them back. In January 1797 the next one is on its way.', columns: [line(1, 9, 'austria/fusilier')] },
    { place: 'alpine-road', text: 'It will take the Austrians, the Mamluks of Egypt, the Russians, the British and the Prussians another eighteen years to be rid of him.', columns: [line(-1, 4, 'austria/fusilier'), line(-1, 4, 'prussia/fusilier', { y: 172 })] },
  ],
};
