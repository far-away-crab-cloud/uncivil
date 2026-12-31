// The battle of Borodino, September 7, 1812
//
// One tile is about 400 meters. North is up. The new road to Moscow runs along the top, through the village of Borodino, and the old one along the bottom, through
// Utitsa, with woods between them. The Kolocha crosses the map from the left to the top, and the Semyonovka, a brook in a ravine, comes down to it from the south.
// The Russians have dug in behind both: a great redoubt on a hill south of Borodino, and three arrow-shaped earthworks, the flèches, a mile farther south.
// An infantry unit is a division or a large brigade of 3,000 to 6,000 men, a unit of horse 2,000 to 4,000, and a unit of guns 90 to 130 of them.
//
// Course of the day, commanders and the armies' totals: the English Wikipedia's "Battle of Borodino", the French one's "Bataille de la Moskova", and
// napoleon-empire.org. Neither page gives the strength of the single divisions. Those here are this game's estimates, fitted to the totals.
//
// Where they disagree, or say nothing:
// - Numbers. The French had 103,000 to 135,000 men and 587 guns, the Russians 125,000 to 160,000 with Cossacks and militia, and 624 to 640 guns.
// - Losses. The French lost 28,000 (their own count) to 42,000, the Russians 40,000 to 53,000.
// - When the flèches fell for good: at about half past seven, ten, or half past eleven. They changed hands several times.
// - When the great redoubt fell: between two and half past three.
//
// The infantry and horse of the Imperial Guard are not on the map, only its heavy guns, which fought all day: the Emperor was asked for it several times, and never sent it. Neither are the Cossacks and the militia who stood
// at the edges and did not fight, some 17,000.
//
// Real, in this game's words: that Napoleon had a cold; that Davout wanted to go around by the old road with 40,000 men, and was told no; that Kutuzov sat
// far behind on a bench and said little; that the redoubt was lost and retaken in the morning, by Yermolov, who had been on his way somewhere else; that Kutaisov, the
// young commander of the Russian artillery, went along and was killed; that a raid by Uvarov's horse and Platov's Cossacks in the north did little and cost
// Napoleon two hours; that cavalry took the redoubt in the end, and Caulaincourt was killed there; and that Bagration was hit in the leg, and died of it.
//
// Map legend:  .=fields  ==road  f=woods  ~=Kolocha  F=ford, or the ravine of the Semyonovka  B=bridge  W=earthworks  t=village  o=farm  h=hill

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const guard = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, ...(untilTurn ? { untilTurn } : {}) });

export const BORODINO: Scenario = {
  id: 'borodino-1812',
  title: 'Borodino',
  date: 'September 7, 1812',
  blurb:
    'The Emperor Napoleon has walked six hundred miles into Russia behind an army that would not stop and fight. Seventy miles from Moscow it has stopped. It has dug itself in, ' +
    'and General Kutuzov is sitting down.',
  sides: {
    allies: { name: 'Russian', they: 'the Russians', theirs: "the Russians'", heads: 'Russians', cause: 'Russian army', brief: 'Russia', letter: 'R', home: 'In St. Petersburg' },
  },
  terrainNames: { ford: 'Ford or ravine', fort: 'Earthworks', house: 'Farm' },
  width: 22,
  height: 15,
  map: [
    '..f.......f~....t.....',
    '==========tB==========',
    '...f.....~~~F.........',
    '......~F~~..F.W.f.....',
    '...~~~~.....F.........',
    '~~~~....f...F...f.....',
    '..f.........Ftt.......',
    '......o....WF....f....',
    '.f...W.....WF.........',
    '......ff..f.F...f.....',
    '.....ffffffff....ff...',
    '...f.fffffffff....f...',
    '......ffff.fff.h......',
    '=============t========',
    '...ff....f....ff...f..',
  ],
  labels: [
    { text: 'Borodino', x: 10, y: 1, area: [[10, 1, 10, 1]] },
    { text: 'Kolocha', aka: ['the river'], x: 5, y: 4, area: [[0, 0, 11, 5, '~FB']] },
    { text: 'Great Redoubt', aka: ['the redoubt'], x: 14, y: 3, area: [[14, 3, 14, 3]] },
    { text: 'The flèches', aka: ['the Flèches'], x: 11, y: 8, area: [[11, 7, 11, 8]] },
    { text: 'Semyonovskaya', x: 14, y: 6, area: [[13, 6, 14, 6]] },
    { text: 'Shevardino', x: 6, y: 7, area: [[5, 7, 6, 8, 'oW']] },
    { text: 'Utitsa', x: 13, y: 13, area: [[13, 13, 13, 13]] },
    { text: 'Gorki', x: 16, y: 0, area: [[16, 0, 16, 0]] },
  ],
  firstSide: 'france',
  // Davout's corps had been drilled for two years, and Morand's and Friant's divisions had been at Austerlitz. Neverovsky's had been raised from recruits that spring.
  quality: { f_guns5: 1, f_morand: 1, f_friant: 1, f_compans: 1, a_neverovsky: -1 },
  chief: { france: 'napoleon', allies: 'kutuzov' },
  clock: { from: 6, each: 1 },
  climate: { city: 'Moscow', month: 8, high: 61, low: 45, wetDays: 12, snowDays: 0, sun: 0.4 },
  turnLimit: 12,
  turnLimitWinner: 'allies',
  nightfall: 'It is six in the evening. Nobody can lift an arm any more. The Russians are still standing, and General Kutuzov writes to the Tsar that he has won.',
  noRoutWhileWaiting: ['france', 'allies'],
  routThreshold: { france: 0.2, allies: 0.2 },
  objectives: [
    { id: 'great-redoubt', name: 'Great Redoubt', x: 14, y: 3, owner: 'allies', capturedBy: 'france' },
    { id: 'fleches', name: 'The flèches', x: 11, y: 8, owner: 'allies', capturedBy: 'france' },
  ],
  needsAll: ['france'],

  units: [
    // ---- Eugène, north of the river and before the redoubt ----
    { id: 'f_delzons', side: 'france', type: 'fusilier', name: "Delzons's Division", leader: 'Gen. Alexis Delzons', x: 8, y: 1 },
    { id: 'f_ornano', side: 'france', type: 'hussar', name: "Ornano's Light Horse", leader: "Gen. Philippe d'Ornano", x: 6, y: 1, order: guard(8, 1, 3) },
    { id: 'f_guns1', side: 'france', type: 'fieldgun', name: "Eugène's Guns", leader: 'Gunners of the Fourth Corps', x: 7, y: 2 },
    { id: 'f_broussier', side: 'france', type: 'fusilier', name: "Broussier's Division", leader: 'Gen. Jean-Baptiste Broussier', x: 9, y: 4 },
    { id: 'f_morand', side: 'france', type: 'fusilier', name: "Morand's Division", leader: 'Gen. Charles Morand', x: 9, y: 5 },
    { id: 'f_gerard', side: 'france', type: 'fusilier', name: "Gérard's Division", leader: 'Gen. Étienne Gérard', x: 8, y: 4 },
    { id: 'f_grouchy', side: 'france', type: 'dragoon', name: "Grouchy's Cavalry Corps", leader: 'Gen. Emmanuel Grouchy', x: 6, y: 5 },
    // ---- Davout and Ney, before the flèches ----
    { id: 'f_guns2', side: 'france', type: 'fieldgun', name: "Ney's Guns", leader: 'Gunners of the Third Corps', x: 8, y: 7 },
    { id: 'f_guns5', side: 'france', type: 'fieldgun', name: "The Guard's Twelve-Pounders", leader: 'Gen. Jean Sorbier', x: 9, y: 7 },
    { id: 'f_guns3', side: 'france', type: 'fieldgun', name: "Davout's Guns", leader: 'Gunners of the First Corps', x: 8, y: 8 },
    { id: 'f_guns4', side: 'france', type: 'horsegun', name: 'Horse Guns of the Cavalry', leader: 'Gunners of the Cavalry Reserve', x: 6, y: 6 },
    { id: 'f_compans', side: 'france', type: 'fusilier', name: "Compans's First Line", leader: 'Gen. Jean Compans', x: 9, y: 8 },
    { id: 'f_compans2', side: 'france', type: 'fusilier', name: "Compans's Second Line", leader: 'Gen. Jean Compans', x: 8, y: 9 },
    { id: 'f_dessaix', side: 'france', type: 'fusilier', name: "Dessaix's Division", leader: 'Gen. Joseph Dessaix', x: 7, y: 8 },
    { id: 'f_friant', side: 'france', type: 'fusilier', name: "Friant's Division", leader: 'Gen. Louis Friant', x: 6, y: 8 },
    { id: 'f_ledru', side: 'france', type: 'fusilier', name: "Ledru's Division", leader: 'Gen. François Ledru', x: 8, y: 6 },
    { id: 'f_razout', side: 'france', type: 'fusilier', name: "Razout's Division", leader: 'Gen. Louis Razout', x: 7, y: 6 },
    { id: 'f_marchand', side: 'france', type: 'voltigeur', name: "Marchand's Württembergers", leader: 'Gen. Jean Marchand', x: 7, y: 7 },
    { id: 'f_nansouty', side: 'france', type: 'cuirassier', name: "Nansouty's Cavalry Corps", leader: 'Gen. Étienne Nansouty', x: 5, y: 7 },
    { id: 'f_montbrun', side: 'france', type: 'cuirassier', name: "Montbrun's Cavalry Corps", leader: 'Gen. Louis-Pierre Montbrun', x: 5, y: 6 },
    { id: 'f_latour', side: 'france', type: 'cuirassier', name: "Latour-Maubourg's Saxons and Poles", leader: 'Gen. Victor de Latour-Maubourg', x: 4, y: 7 },
    // ---- the Poles, on the old road ----
    { id: 'f_krasinski', side: 'france', type: 'fusilier', name: "Krasiński's Poles", leader: 'Gen. Izydor Krasiński', x: 4, y: 13 },
    { id: 'f_zajaczek', side: 'france', type: 'fusilier', name: "Zajączek's Poles", leader: 'Gen. Józef Zajączek', x: 3, y: 13 },
    { id: 'f_polehorse', side: 'france', type: 'hussar', name: 'Polish Light Horse', leader: 'Gen. Józef Poniatowski', x: 2, y: 13 },

    // ---- Barclay, on the right ----
    { id: 'a_jagers', side: 'allies', type: 'voltigeur', name: 'Jägers of the Guard', leader: 'Col. Karl Bistrom', x: 10, y: 1, order: { kind: 'hold', radius: 0 } },
    { id: 'a_eugen', side: 'allies', type: 'fusilier', name: "Prince Eugen's Division", leader: 'Gen. Karl Baggovut', x: 17, y: 2, order: guard(17, 2, 1, 3) },
    { id: 'a_olsufiev', side: 'allies', type: 'fusilier', name: "Olsufiev's Division", leader: 'Gen. Karl Baggovut', x: 18, y: 2, order: guard(18, 2, 1, 3) },
    { id: 'a_tolstoy', side: 'allies', type: 'fusilier', name: "Ostermann-Tolstoy's Corps", leader: 'Gen. Alexander Ostermann-Tolstoy', x: 16, y: 2, order: guard(16, 2, 1, 6) },
    { id: 'a_korff', side: 'allies', type: 'dragoon', name: "Korff's Dragoons", leader: 'Gen. Fyodor Korff', x: 17, y: 4, order: guard(16, 4, 2, 6) },
    { id: 'a_guns1', side: 'allies', type: 'fieldgun', name: 'Guns at Gorki', leader: 'Gen. Alexander Kutaisov', x: 15, y: 1, order: guard(14, 1, 1) },
    { id: 'a_uvarov', side: 'allies', type: 'hussar', name: "Uvarov's Cavalry Corps", leader: 'Gen. Fyodor Uvarov', x: 14, y: 0 },
    { id: 'a_platov', side: 'allies', type: 'cossack', name: "Platov's Cossacks", leader: 'Gen. Matvei Platov', x: 15, y: 0 },
    // ---- the redoubt, and Dokhturov beside it ----
    { id: 'a_paskevich', side: 'allies', type: 'fusilier', name: "Paskevich's Division", leader: 'Gen. Nikolai Raevsky', x: 14, y: 3, order: { kind: 'hold', radius: 0 } },
    { id: 'a_vasilchikov', side: 'allies', type: 'fusilier', name: "Vasilchikov's Division", leader: 'Gen. Nikolai Raevsky', x: 14, y: 4, order: guard(14, 4, 1) },
    { id: 'a_guns2', side: 'allies', type: 'fieldgun', name: 'Guns of the Redoubt', leader: 'Gunners of the 26th Brigade', x: 15, y: 3, order: guard(14, 3, 1) },
    { id: 'a_likhachev', side: 'allies', type: 'fusilier', name: "Likhachev's Division", leader: 'Gen. Pyotr Likhachev', x: 15, y: 4, order: guard(14, 3, 2) },
    { id: 'a_kaptsevich', side: 'allies', type: 'fusilier', name: "Kaptsevich's Division", leader: 'Gen. Dmitry Dokhturov', x: 14, y: 2, order: guard(14, 2, 2) },
    // ---- Bagration, on the left ----
    { id: 'a_vorontsov', side: 'allies', type: 'guardsman', name: "Vorontsov's Grenadiers", leader: 'Gen. Mikhail Vorontsov', x: 11, y: 8, order: { kind: 'hold', radius: 0 } },
    { id: 'a_neverovsky', side: 'allies', type: 'fusilier', name: "Neverovsky's Division", leader: 'Gen. Dmitry Neverovsky', x: 11, y: 7, order: guard(11, 7, 1) },
    { id: 'a_mecklenburg', side: 'allies', type: 'guardsman', name: "Mecklenburg's Grenadiers", leader: 'Prince Karl of Mecklenburg', x: 13, y: 7, order: guard(12, 7, 2) },
    { id: 'a_guns3', side: 'allies', type: 'fieldgun', name: "Bagration's Guns", leader: 'Gunners of the Second Army', x: 12, y: 8, order: guard(12, 8, 1) },
    { id: 'a_sievers', side: 'allies', type: 'dragoon', name: "Sievers's Dragoons", leader: 'Gen. Karl Sievers', x: 14, y: 8, order: guard(13, 8, 3) },
    { id: 'a_duka', side: 'allies', type: 'cuirassier', name: "Duka's Cuirassiers", leader: 'Gen. Ilya Duka', x: 15, y: 7, order: guard(13, 7, 3) },
    // ---- Tuchkov, on the old road ----
    { id: 'a_strogonov', side: 'allies', type: 'guardsman', name: "Stroganov's Grenadiers", leader: 'Gen. Pavel Stroganov', x: 13, y: 13, order: guard(13, 13, 2) },
    { id: 'a_konovnitsyn', side: 'allies', type: 'fusilier', name: "Konovnitsyn's Division", leader: 'Gen. Pyotr Konovnitsyn', x: 14, y: 12, order: guard(13, 12, 2, 3) },
    { id: 'a_karpov', side: 'allies', type: 'cossack', name: "Karpov's Cossacks", leader: 'Gen. Akim Karpov', x: 15, y: 14, order: guard(14, 14, 2) },
  ],
  reinforcements: [
    {
      turn: 3, side: 'france', from: 'west', eventId: 'no_guard',
      units: [
        { id: 'f_junot', side: 'france', type: 'fusilier', name: "Ochs's Westphalians", leader: 'Gen. Andoche Junot', x: 3, y: 9 },
        { id: 'f_tharreau', side: 'france', type: 'fusilier', name: "Tharreau's Westphalians", leader: 'Gen. Jean-Victor Tharreau', x: 3, y: 10 },
      ],
    },
    {
      turn: 4, side: 'allies', from: 'east',
      units: [
        { id: 'a_guard', side: 'allies', type: 'guardsman', name: 'Lithuanian and Izmailovsky Guards', leader: 'Gen. Nikolai Lavrov', x: 18, y: 6 },
        { id: 'a_horseguard', side: 'allies', type: 'cuirassier', name: 'Horse Guards and Chevalier Guards', leader: 'Gen. Ivan Shevich', x: 18, y: 5 },
      ],
    },
    {
      // most of them never came: the one who knew where they stood had been killed in the redoubt
      turn: 8, side: 'allies', from: 'east',
      units: [
        { id: 'a_guns4', side: 'allies', type: 'horsegun', name: 'Horse Guns of the Reserve', leader: 'Gunners of the Guard', x: 19, y: 5 },
      ],
    },
  ],

  characters: [
    { id: 'napoleon', name: 'Emperor Napoleon', title: 'Emperor of the French. Has a cold', side: 'france', at: { x: 5, y: 8 }, king: true, units: ['f_guns2', 'f_guns3', 'f_guns5'], bonus: { kind: 'guns', name: 'Five hundred guns' } },
    { id: 'davout', name: 'Marshal Davout', title: 'First Corps', side: 'france', units: ['f_compans', 'f_compans2', 'f_dessaix', 'f_friant'], bonus: { kind: 'defend', name: 'The Iron Marshal' } },
    { id: 'ney', name: 'Marshal Ney', title: 'Third Corps', side: 'france', units: ['f_ledru', 'f_razout', 'f_marchand'], bonus: { kind: 'attack', name: 'In front of everybody' } },
    { id: 'eugene', name: 'Prince Eugène', title: "Fourth Corps. The Emperor's stepson", side: 'france', units: ['f_delzons', 'f_broussier', 'f_morand', 'f_gerard'] },
    { id: 'murat', name: 'King Murat', title: 'Cavalry Reserve. King of Naples by now', side: 'france', units: ['f_nansouty', 'f_latour', 'f_grouchy'], bonus: { kind: 'march', name: 'The best-dressed man in the army' } },
    { id: 'caulaincourt', name: 'General Caulaincourt', title: 'Takes over from General Montbrun', side: 'france', units: ['f_montbrun'], bonus: { kind: 'attack', name: 'In by the back door' } },
    { id: 'poniatowski', name: 'Prince Poniatowski', title: 'Fifth Corps, the Poles, on the old road', side: 'france', units: ['f_krasinski', 'f_zajaczek', 'f_polehorse'] },

    { id: 'kutuzov', name: 'General Kutuzov', title: 'Commander in chief. Has found a bench', side: 'allies', at: { x: 16, y: 0 }, units: ['a_guard'], bonus: { kind: 'defend', name: 'In no hurry' } },
    { id: 'barclay', name: 'General Barclay', title: 'First Army, the right wing', side: 'allies', units: ['a_eugen', 'a_olsufiev', 'a_tolstoy'], bonus: { kind: 'defend', name: 'In full dress uniform' } },
    { id: 'bagration', name: 'Prince Bagration', title: 'Second Army, the left wing', side: 'allies', units: ['a_vorontsov', 'a_neverovsky', 'a_mecklenburg'], bonus: { kind: 'defend', name: 'The rear guard of an army' } },
    { id: 'raevsky', name: 'General Raevsky', title: 'In the great redoubt', side: 'allies', units: ['a_paskevich', 'a_vasilchikov'], bonus: { kind: 'defend', name: "Raevsky's redoubt" } },
    { id: 'yermolov', name: 'General Yermolov', title: "Barclay's chief of staff, on his way somewhere else", side: 'allies', at: 'a_tolstoy', units: ['a_likhachev', 'a_kaptsevich'] },
    { id: 'tuchkov', name: 'General Tuchkov', title: 'Third Corps, on the old road', side: 'allies', units: ['a_strogonov', 'a_konovnitsyn'] },
    { id: 'platov', name: 'Ataman Platov', title: 'Cossacks of the Don', side: 'allies', units: ['a_platov', 'a_uvarov'], bonus: { kind: 'march', name: 'Around the back' } },
    { id: 'kutaisov', name: 'General Kutaisov', title: 'All the guns of the army, aged 28', side: 'allies', units: ['a_guns1', 'a_guns2', 'a_guns4'], bonus: { kind: 'guns', name: 'Until they sit on the cannon' } },
    { id: 'narrator', name: '1812', title: '', side: 'neutral' },
  ],

  briefing: {
    france: [
      'You are Emperor Napoleon, and have a cold. You came into Russia in June with the largest army that anybody had ever seen. The Russians would not fight it. You are now seventy miles from Moscow, with less than a third of it, and they have stopped.',
      'They are dug in behind the brook that is called the Semyonovka. There is a great redoubt on the hill south of Borodino, and there are three small ones, the flèches, a mile south of that. Prince Eugène has the one, and Marshal Davout and Marshal Ney have the others.',
      'Marshal Davout would like to go around by the old road with forty thousand men. You have told him that it is too dangerous. Prince Poniatowski is on that road, with ten thousand.',
      'You have more than 500 guns. Use them first. General Junot\'s Westphalians come up on turn 3. The Guard has lent you its heavy guns, and stays where it is.',
      'VICTORY: Take both the Great Redoubt and the flèches with infantry (each takes two or more turns) and hold them at once, or reduce the Russian army below 20% of its strength after all of it has come.',
      'DEFEAT: If the Russians still have one of the two at the end of turn 12, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
    allies: [
      'You are General Kutuzov. You are sixty-six, blind in one eye, and have had the army for nine days. Everybody wants a battle before Moscow, the Tsar most of all. You do not, but here is as good a place as any.',
      'Prince Bagration holds the left, with the flèches in front of him. General Raevsky is in the great redoubt. General Barclay has the right, behind the Kolocha, where nobody is going to attack. It would be as well to notice that soon, and to send his men where they are needed.',
      'General Tuchkov is on the old road at Utitsa. Ataman Platov has found a ford in the north and would like to pay somebody a visit. The Guard comes up on turn 4. General Kutaisov has more guns in reserve somewhere, and will have found them by turn 8.',
      'You need not win. You need to be here in the evening.',
      'VICTORY: Still hold the Great Redoubt or the flèches at the end of turn 12, or reduce the French army below 20% of its strength after all of it has come.',
      'DEFEAT: If the French hold both the Great Redoubt and the flèches at once, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The seventh of September, 1812, six in the morning, seventy miles west of Moscow. A quarter of a million men have been standing in the fog for an hour. Then the sun comes up.', places: ['Borodino'] },
        { speaker: 'napoleon', text: 'It is the sun of Austerlitz! Atchoo.', to: 'davout' },
        { speaker: 'davout', text: 'Bless you, Sire. Give me forty thousand men and the old road, and I shall be behind them by eight.', to: 'napoleon', places: ['Utitsa'] },
        { speaker: 'napoleon', text: 'You always want to go around people, Marshal Davout. Today we are going through them.', to: 'davout', places: ['Great Redoubt', 'The flèches'] },
      ],
    },
    {
      id: 'kutuzov_sits',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 1,
      lines: [
        { speaker: 'barclay', text: 'They are attacking on the left, General Kutuzov. All my men are on the right.', to: 'kutuzov', places: ['The flèches'] },
        { speaker: 'kutuzov', text: 'Then they are quite safe, General Barclay. Is that a chicken?', to: 'barclay' },
        { speaker: 'barclay', text: 'It is your breakfast. May I send Baggovut\'s corps across?', to: 'kutuzov', units: ['a_eugen', 'a_olsufiev'] },
        { speaker: 'kutuzov', text: 'Do that, do that. I was going to say so.', to: 'barclay' },
      ],
    },
    {
      id: 'no_guard',
      trigger: 'turnStart',
      when: () => false, // fired by the arrival of the Westphalians
      lines: [
        { speaker: 'ney', text: 'One more push and they are finished. Send us the Guard!', to: 'murat' },
        { speaker: 'murat', text: 'I have asked him twice. He says that it is too early to see the board clearly.', to: 'ney' },
        { speaker: 'ney', text: 'What is he doing back there? If he is tired of being a general, let him go home and be an emperor, and we will do the rest.', to: 'murat' },
        { speaker: 'murat', text: 'He is sending the Westphalians.', to: 'ney', units: ['f_junot', 'f_tharreau'] },
      ],
    },
    {
      id: 'raid',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn >= 3 && s.units.some((u) => (u.id === 'a_platov' || u.id === 'a_uvarov') && u.x <= 10 && u.y <= 3),
      lines: [
        { speaker: 'eugene', text: 'There are Cossacks behind me, Sire! I do not know how many. They will not stand still.', to: 'napoleon', places: ['Kolocha'] },
        { speaker: 'platov', text: 'We found some wagons. We were going to do more, but they were very good wagons.' },
      ],
    },
    {
      id: 'yermolov_detour',
      trigger: 'afterAction',
      when: (s) => s.turn >= 2 && !!at(s, 'a_likhachev') && s.objectives[0].capturePoints < 20,
      lines: [
        { speaker: 'yermolov', text: 'I was only bringing some guns to the left. Why is everybody running the other way?', to: 'raevsky', places: ['Great Redoubt'] },
        { speaker: 'raevsky', text: 'Because the French are in my redoubt, and I have a bad leg.', to: 'yermolov' },
        { speaker: 'yermolov', text: 'Are you coming, General Kutaisov?', to: 'kutaisov' },
        { speaker: 'kutaisov', text: 'I am supposed to look after six hundred guns.', to: 'yermolov' },
        { speaker: 'yermolov', text: 'Eighteen of them are in there.', to: 'kutaisov', units: ['a_guns2'] },
      ],
    },
    {
      id: 'allies_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'allies') < 0.45 && s.turn > 5,
      lines: [
        { speaker: 'barclay', text: 'We have lost half of the army, General Kutuzov. Shall I write that we are falling back?', to: 'kutuzov' },
        { speaker: 'kutuzov', text: 'Write that we attack tomorrow. It will cheer them up. Then fall back.', to: 'barclay' },
      ],
    },
    {
      id: 'france_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'france') < 0.45 && s.turn > 5,
      lines: [
        { speaker: 'davout', text: 'My horse has been killed and has fallen on me, Sire. I mention it only because of the old road.', to: 'napoleon', places: ['Utitsa'] },
        { speaker: 'napoleon', text: 'If there is another battle tomorrow, Marshal Davout, what shall I fight it with?', to: 'davout' },
        { speaker: 'davout', text: 'With the Guard, Sire. It is the only part of the army that has had lunch.', to: 'napoleon' },
      ],
    },
  ],

  outro: {
    france: [
      { speaker: 'murat', text: 'The redoubt is ours, Sire, and the flèches. There is nobody left in them.', to: 'napoleon', places: ['Great Redoubt'] },
      { speaker: 'napoleon', text: 'Where are the prisoners?', to: 'murat' },
      { speaker: 'murat', text: 'There are none, Sire. I think that they did not know they were supposed to.', to: 'napoleon' },
      { speaker: 'narrator', text: 'This is how the real battle went. The flèches changed hands until about noon. Prince Bagration was hit in the leg there, and died of it. Cavalry took the great redoubt in the afternoon, and General Caulaincourt was killed inside. The Russians went back to the next ridge and stood there. Emperor Napoleon had been asked for the Guard several times, and had kept it.', places: ['The flèches'] },
      { speaker: 'narrator', text: 'The French lost 28,000 to 42,000 men, and the Russians 40,000 to 53,000. No other day of these wars cost so many until Leipzig, which took four. A week later the French were in Moscow. There was nobody there to surrender it, and that night it began to burn.' },
    ],
    allies: [
      { speaker: 'barclay', text: 'It is dark. We are still here.', to: 'kutuzov', places: ['Great Redoubt'] },
      { speaker: 'kutuzov', text: 'Then I have won. Bring me a pen.', to: 'barclay' },
      { speaker: 'platov', text: 'And tomorrow, General Kutuzov?', to: 'kutuzov' },
      { speaker: 'kutuzov', text: 'Tomorrow we retreat. One should not do the same thing two days running.', to: 'platov' },
      { speaker: 'narrator', text: 'In the real battle the flèches changed hands until about noon, and Prince Bagration was hit in the leg there and died of it. Cavalry took the great redoubt in the afternoon. The Russians went back to the next ridge and stood there until night. Emperor Napoleon had been asked for the Guard several times, and had kept it.', places: ['The flèches'] },
      { speaker: 'narrator', text: 'The French lost 28,000 to 42,000 men, and the Russians 40,000 to 53,000. General Kutuzov wrote to the Tsar that he had held the field, and was made a field marshal. A week later he let the French have Moscow. By December they had gone, and so had most of their army.' },
    ],
  },
};
