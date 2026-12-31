// The addresses that open the game on a screen of the Archives or on a campaign (src/screenLink.ts), with all the eras at hand.

import { describe, expect, it } from 'vitest';
import { tunesIn } from '@core/audio/allTunes';
import { askedScreen, screenLink, SCREENS, type Screen } from '@core/screenLink';
import { ERAS, sidesOf } from '@core/war/eras';
import { fielded } from '@core/war/fielded';
import { UNIT_STATS } from '@core/engine/data';
import { STRATEGIES } from '@core/engine/strategies';
import { everyone } from '@setting/scenario/people';
import { everyPlace } from '@setting/scenario/places';
import { notOffered } from '@setting/scenario/openPlans';
import { PLANS } from '@setting/scenario/plans';

const comesBack = (screen: Screen, ids: string[]) => {
  expect(ids.length, screen).toBeGreaterThan(0);
  for (const open of ids) {
    expect(askedScreen(screenLink(screen, { open }))?.open, `${screen} ${open}`).toBe(open);
    expect(askedScreen(`?show=${screen}&open=${encodeURIComponent(open)}`)?.open, `${screen} ${open}, by its id`).toBe(open);
  }
};

describe('the address of a screen', () => {
  it('opens each of them', () => {
    for (const screen of Object.keys(SCREENS) as Screen[]) expect(askedScreen(screenLink(screen))).toEqual({ screen });
  });

  it('finds every person, kind of unit, place, tune, strategy and campaign again', () => {
    comesBack('people', everyone().map((p) => p.character.id));
    comesBack('units', Object.keys(UNIT_STATS));
    comesBack('places', everyPlace().map((p) => p.id));
    comesBack('music', tunesIn(null).map((t) => t.id));
    comesBack('strategies', STRATEGIES.map((s) => s.id));
    comesBack('campaigns', PLANS.map((p) => p.id).filter((id) => !notOffered(id)));
  });

  it('keeps the era and the side, for every side of every era', () => {
    for (const { id: era } of ERAS) {
      expect(sidesOf(era).length, era).toBeGreaterThan(1);
      for (const side of sidesOf(era)) {
        expect(askedScreen(screenLink('units', { era, side }))).toEqual({ screen: 'units', era, side: side.toLowerCase() });
        expect(fielded(era, side).size, `${era}, ${side}`).toBeGreaterThan(0);
      }
    }
    expect(askedScreen(screenLink('people', { era: null }))?.era).toBeNull();
  });

  it('finds the era by itself from what is to be open, or from the side', () => {
    expect(askedScreen('?show=people&open=Saladin')).toEqual({ screen: 'people', era: 'crusades', open: 'saladin' });
    expect(askedScreen('?show=units&side=Ayyubid')).toEqual({ screen: 'units', era: 'crusades', side: 'ayyubid' });
  });

  it('opens nothing for a screen that the game does not have, and leaves out what it does not know', () => {
    for (const search of ['', '?battle=gettysburg', '?show=', '?show=battle', '?show=constructor']) expect(askedScreen(search), search).toBeNull();
    expect(askedScreen('?show=people&era=atlantis&open=nobody-at-all')).toEqual({ screen: 'people' });
  });
});
