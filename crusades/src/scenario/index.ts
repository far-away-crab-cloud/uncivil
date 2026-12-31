// The battles of the Crusades, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';
import { ARSUF } from './arsuf';
import { ACRE } from './acre';
import { HATTIN } from './hattin';
import { JAFFA } from './jaffa';
import { JERUSALEM } from './jerusalem';
import { MONTGISARD } from './montgisard';

export const BATTLES: Scenario[] = [MONTGISARD, HATTIN, JERUSALEM, ACRE, ARSUF, JAFFA].map(dressed);

export const findBattle = (id: string): Scenario | undefined => BATTLES.find((b) => b.id === id);

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [MONTGISARD.id]: {
    crusader:
      "The Kingdom of Jerusalem is eighty years old, and has more enemies than knights. Its king, Baldwin, is sixteen. He has leprosy, and everybody knows that he will not live long. This autumn the best of his knights have gone north to besiege a castle, and Saladin, who rules Egypt and most of Syria, has seen that they are gone. He has marched up the coast with a great army, past Gaza and past Ascalon, where the king had just got in before him. Now he is on the way to Jerusalem, and there is nobody in front of him at all.",
    ayyubid:
      "Saladin has Egypt, and he has Damascus. Between the two lies the Kingdom of Jerusalem, which stops everybody who travels from one to the other. This autumn its knights are away in the north. Saladin has marched up from Egypt with 26,000 men, if you believe those who had to run from them. The young king has shut himself up in Ascalon. The road to Jerusalem is open, the villages are rich, and the men have been told that they may help themselves. Nothing can go wrong now.",
  },
  [HATTIN.id]: {
    crusader:
      "Ten years after Montgisard, King Baldwin is dead. His sister's husband, Guy of Lusignan, is king, and half of the barons think that he should not be. There was a truce with Saladin until Raynald of Châtillon robbed a caravan, and would not give it back. Now Saladin has crossed the Jordan with everybody he can find. The king has emptied every castle to meet him: 1,200 knights, and more men on foot than the kingdom has ever seen. They were at the springs of Saffuriya, with plenty to drink. Then came the news that Saladin had taken Tiberias.",
    ayyubid:
      "Saladin has Egypt, Damascus, Aleppo, and the word of Mosul. The Kingdom of Jerusalem is in the middle of it all, and quarrels with itself. Raynald of Châtillon has broken the truce and robbed a caravan, and Saladin has sworn to kill him for it. But an army that sits beside its own springs cannot be beaten. So Saladin has taken the town of Tiberias, with the wife of Count Raymond in its castle, and has waited to see whether the knights would come for her. They have come. It is July, and there is no water on the way.",
  },
  [JERUSALEM.id]: {
    crusader:
      "Three months after Hattin there is almost nothing left of the kingdom. King Guy is a prisoner. Acre, Jaffa and Ascalon have opened their gates, and Tyre is holding out by the sea. Everybody who could walk has fled to Jerusalem, where there are more people than houses, and hardly a man who has ever held a sword. Balian of Ibelin got away from Hattin. Saladin let him through to fetch his family. When the people saw him in the street, they would not let him leave.",
    ayyubid:
      "In three months Saladin has taken nearly every town between Egypt and Tripoli, most of them without a fight. Now he has come to Jerusalem, which the Crusaders took in 1099. He offered to spare everybody if the gates were opened. They answered that they would rather die in it. The whole Muslim world has its eyes on him, and half of its scholars have come to his camp to watch.",
  },
  [ACRE.id]: {
    crusader:
      "Saladin has let King Guy go. Guy had nowhere to go to: Conrad of Montferrat holds Tyre, the last town that is left, and will not open the gate to him. So in August 1189 the king without a kingdom marched to Acre with a few hundred knights and sat down in front of a city with twice as many men in it. Everybody thought that he had gone mad. Then the ships began to come: Danes, Frisians, Flemings, Germans, French. Now he has an army, and Saladin has come to see to it.",
    ayyubid:
      "Saladin has Jerusalem, and the war should be over. But he let King Guy go, and Guy has sat down in front of Acre with every knight who can pay for a ship. The Pope has called for a new crusade. The Emperor of the Germans is on his way by land, and the kings of France and England have sworn to come by sea. If the camp in front of Acre is still there when they arrive, there will be no getting rid of it.",
  },
  [JAFFA.id]: {
    crusader:
      "Since Arsuf Richard has twice been within a day's march of Jerusalem, and has twice turned around, because he could have taken it but not kept it. He was in Acre, packing to go home, when Saladin fell on Jaffa. He put to sea the same evening with whatever ships there were. Four days later he has the town back, and a few hundred men. His real army is coming by land, and is held up. Saladin's is not.",
    ayyubid:
      "Saladin has been at war for five years without a rest. His emirs want to go home, his treasury is empty, and he is ill. When Richard went off to Acre he saw a last chance, and took the town of Jaffa in five days. Then his soldiers began to plunder and would not listen to anybody, and Richard came in from the sea. But now there is news from the scouts. The king is outside the walls, in a tent, with a handful of men, and has hardly any horses.",
  },
  [ARSUF.id]: {
    crusader:
      "Four years ago Saladin destroyed the army of the Kingdom of Jerusalem at Hattin, and took the city. Three kings set out from Europe to get it back. The Emperor Frederick drowned on the way. King Philip of France went home when Acre had fallen, with a cough. That leaves King Richard. He has marched out of Acre with everybody who could be got out of its taverns, and is going down the coast to Jaffa, because without a harbor nobody can get to Jerusalem or live there. He keeps the sea on one side, his ships on the sea, and his temper, so far.",
    ayyubid:
      "Saladin has Jerusalem, and has had it for four years. But his emirs have been in the field for two years without going home, he could not save Acre, and after it fell King Richard had more than 2,600 of its garrison, who had surrendered, killed in front of his eyes. Now King Richard is marching down the coast. If he gets to Jaffa he has a harbor a few days from Jerusalem. Every day the horsemen have shot at his column, and every day it has closed up and gone on. It has to be stopped before it is behind walls again.",
  },
};
