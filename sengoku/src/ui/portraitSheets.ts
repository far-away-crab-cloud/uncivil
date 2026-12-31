// The sheets of portraits, and who is where in them, four to a row. There are paintings of a few of these people, most of them made after they were dead. The portraits
// are new ones, made up after what is told of each (sengoku/src/assets/CREDITS.md).
export const SHEETS: { key: string; url: string; who: string[] }[] = [
  {
    // the last two are nobody in particular
    key: 'sengoku-portraits-1',
    url: new URL('../assets/portraits/portraits-1.png', import.meta.url).href,
    who: [
      'nobunaga', 'mori-yoshinari', 'ikeda-tsuneoki-young', 'maeda-toshiie',
      'hattori-koheita', 'mori-shinsuke', 'sassa-narimasa', 'hayashi-hidesada',
      'yoshimoto', 'motoyasu', 'okabe-motonobu', 'matsui-munenobu',
      'ii-naomori', 'asahina-yasutomo', 'palanquin-bearer', 'old-ashigaru',
    ],
  },
  {
    key: 'sengoku-portraits-2',
    url: new URL('../assets/portraits/portraits-2.png', import.meta.url).href,
    who: [
      'ieyasu', 'sakai-tadatsugu', 'ishikawa-kazumasa', 'honda-tadakatsu',
      'okubo-tadayo', 'natsume-yoshinobu', 'sakuma-nobumori', 'hirate-hirohide',
      'shingen', 'katsuyori', 'yamagata-masakage', 'baba-nobuharu',
      'naito-masatoyo', 'oyamada-nobushige', 'torii-suneemon', 'okudaira-sadamasa',
    ],
  },
  {
    key: 'sengoku-portraits-3',
    url: new URL('../assets/portraits/portraits-3.png', import.meta.url).href,
    who: [
      'hideyoshi', 'kuroda-kanbei', 'takayama-ukon', 'nakagawa-kiyohide',
      'ikeda-tsuneoki', 'akechi-mitsuhide', 'saito-toshimitsu', 'mimaki-kaneaki',
      'mori-nagayoshi', 'hori-hidemasa', 'hidetsugu', 'ii-naomasa',
      'sakakibara-yasumasa', 'niwa-ujishige', 'oda-nobukatsu', 'ieyasu-old',
    ],
  },
  {
    key: 'sengoku-portraits-4',
    url: new URL('../assets/portraits/portraits-4.png', import.meta.url).href,
    who: [
      'ishida-mitsunari', 'otani-yoshitsugu', 'shima-sakon', 'konishi-yukinaga',
      'ukita-hideie', 'kobayakawa-hideaki', 'shimazu-yoshihiro', 'kikkawa-hiroie',
      'ankokuji-ekei', 'mori-hidemoto', 'fukushima-masanori', 'kuroda-nagamasa',
      'hosokawa-tadaoki', 'todo-takatora', 'ieyasu-1600', 'shimazu-toyohisa',
    ],
  },
];
