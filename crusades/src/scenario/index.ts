// The battles of the Crusades, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';
import { ARSUF } from './arsuf';
import { HATTIN } from './hattin';
import { JERUSALEM } from './jerusalem';
import { MONTGISARD } from './montgisard';

export const BATTLES: Scenario[] = [MONTGISARD, HATTIN, JERUSALEM, ARSUF].map(dressed);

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
  [ARSUF.id]: {
    crusader:
      "Four years ago Saladin destroyed the army of the Kingdom of Jerusalem at Hattin, and took the city. Three kings set out from Europe to get it back. The Emperor Frederick drowned on the way. King Philip of France went home when Acre had fallen, with a cough. That leaves King Richard. He has marched out of Acre with everybody who could be got out of its taverns, and is going down the coast to Jaffa, because without a harbor nobody can get to Jerusalem or live there. He keeps the sea on one side, his ships on the sea, and his temper, so far.",
    ayyubid:
      "Saladin has Jerusalem, and has had it for four years. But his emirs have been in the field for two years without going home, he could not save Acre, and after it fell King Richard had more than 2,600 of its garrison, who had surrendered, killed in front of his eyes. Now King Richard is marching down the coast. If he gets to Jaffa he has a harbor a few days from Jerusalem. Every day the horsemen have shot at his column, and every day it has closed up and gone on. It has to be stopped before it is behind walls again.",
  },
};
