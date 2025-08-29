export const DRUG_SLANG_DICTIONARY = {
  // Direct drug terms
  cocaine: ['cocaine', 'coke', 'crack', 'snow', 'blow', 'yayo', 'white', 'powder', 'nose candy'],
  heroin: ['heroin', 'smack', 'dope', 'horse', 'junk', 'skag', 'black tar'],
  marijuana: ['weed', 'marijuana', 'ganja', 'hash', 'pot', 'grass', 'mary jane', 'chronic', 'bud', 'herb'],
  methamphetamine: ['meth', 'crystal', 'ice', 'glass', 'crank', 'speed', 'chalk'],
  lsd: ['lsd', 'acid', 'tabs', 'doses', 'lucy'],
  mdma: ['molly', 'mdma', 'ecstasy', 'e', 'x', 'beans', 'pills'],
  prescription: ['xanax', 'xan', 'benzo', 'oxy', 'oxycontin', 'addy', 'adderall', 'perc', 'bars'],
  ketamine: ['ketamine', 'ket', 'special k', 'vitamin k'],
  mushrooms: ['shrooms', 'mushrooms', 'magic mushrooms', 'caps'],
  other: ['dmt', 'lean', 'syrup', 'fentanyl', 'opium'],

  // Obfuscated variants (leetspeak)
  obfuscated: [
    'c0ke', 'c0ca!ne', 'w33d', 'm3th', 'h3r0in', 'x4nax', 'xann!es',
    'moll33', 'ecst4sy', '0xy', 'k3t4mine', 'shr00ms', 'l3an'
  ],

  // Drug-related emojis
  emojis: ['💊', '🍁', '💉', '🌿', '🍄', '🧪', '💎', '❄️', '🟫', '🟪'],

  // Transaction/distribution terms
  transaction: [
    'plug', 'connect', 'dealer', 'supplier', 'delivery', 'drop', 'pickup',
    'stash', 'bag', 'zip', 'brick', 'weight', 'scale', 'move', 'flip',
    'trap', 'serve', 'front', 'spot', 'corner', 'block'
  ],

  // Slang for quantities
  quantities: [
    'gram', 'g', 'eighth', 'quarter', 'half', 'oz', 'ounce', 'pound',
    'key', 'kilo', 'brick', 'slab', 'dime', 'dub', 'twenty', 'fifty'
  ],

  // Common phrases
  phrases: [
    'good stuff', 'clean product', 'high quality', 'pure', 'fresh batch',
    'new shipment', 'just landed', 'direct from', 'wholesale prices',
    'bulk discount', 'moving fast', 'limited time', 'discreet delivery'
  ],

  // Meeting/communication terms
  communication: [
    'hit me up', 'dm me', 'text me', 'call me', 'link up', 'meet up',
    'slide through', 'come through', 'pull up', 'swing by', 'stop by'
  ]
};

export const EMOJI_MAPPINGS: Record<string, string> = {
  '💊': 'pills',
  '🍁': 'weed',
  '💉': 'injection',
  '🌿': 'herb',
  '🍄': 'mushrooms',
  '🧪': 'drugs',
  '💎': 'crystal',
  '❄️': 'cocaine',
  '🟫': 'heroin',
  '🟪': 'lean'
};

export function getAllDrugTerms(): string[] {
  const allTerms: string[] = [];
  Object.values(DRUG_SLANG_DICTIONARY).forEach(category => {
    if (Array.isArray(category)) {
      allTerms.push(...category);
    }
  });
  return allTerms;
}

export function getHighRiskTerms(): string[] {
  return [
    ...DRUG_SLANG_DICTIONARY.cocaine,
    ...DRUG_SLANG_DICTIONARY.heroin,
    ...DRUG_SLANG_DICTIONARY.methamphetamine,
    ...DRUG_SLANG_DICTIONARY.lsd,
    ...DRUG_SLANG_DICTIONARY.other,
    ...DRUG_SLANG_DICTIONARY.obfuscated
  ];
}

export function getSuspiciousTerms(): string[] {
  return [
    ...DRUG_SLANG_DICTIONARY.marijuana,
    ...DRUG_SLANG_DICTIONARY.mdma,
    ...DRUG_SLANG_DICTIONARY.prescription,
    ...DRUG_SLANG_DICTIONARY.ketamine,
    ...DRUG_SLANG_DICTIONARY.mushrooms
  ];
}
