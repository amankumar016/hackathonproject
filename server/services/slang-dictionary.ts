export const DRUG_SLANG_DICTIONARY = {
  // Direct drug terms
  cocaine: ['cocaine', 'coke', 'crack', 'snow', 'blow', 'yayo', 'white', 'powder', 'nose candy', 'charlie', 'columbian', 'flake', 'rock', 'base'],
  heroin: ['heroin', 'smack', 'dope', 'horse', 'junk', 'skag', 'black tar', 'brown', 'china white', 'dragon', 'mud', 'black', 'tar'],
  marijuana: ['weed', 'marijuana', 'ganja', 'hash', 'pot', 'grass', 'mary jane', 'chronic', 'bud', 'herb', 'green', 'skunk', 'dank', 'fire', 'loud', 'kush', 'og', 'hemp', 'thc', 'cbd'],
  methamphetamine: ['meth', 'crystal', 'ice', 'glass', 'crank', 'speed', 'chalk', 'blue', 'shards', 'clear', 'crystal meth', 'tina'],
  lsd: ['lsd', 'acid', 'tabs', 'doses', 'lucy', 'blotter', 'trips', 'paper', 'windowpane', 'microdots'],
  mdma: ['molly', 'mdma', 'ecstasy', 'e', 'x', 'beans', 'pills', 'rolls', 'thizz', 'disco biscuits', 'love drug'],
  prescription: ['xanax', 'xan', 'benzo', 'oxy', 'oxycontin', 'addy', 'adderall', 'perc', 'bars', 'roxys', 'blues', 'footballs', 'benzos', 'valium', 'klonopin', 'ativan'],
  ketamine: ['ketamine', 'ket', 'special k', 'vitamin k', 'cat valium', 'kit kat'],
  mushrooms: ['shrooms', 'mushrooms', 'magic mushrooms', 'caps', 'stems', 'boomers', 'cubes', 'psilocybin'],
  other: ['dmt', 'lean', 'syrup', 'fentanyl', 'opium', 'pcp', 'angel dust', 'salvia', 'spice', 'k2', 'bath salts', 'flakka'],

  // Obfuscated variants (leetspeak and creative spelling)
  obfuscated: [
    'c0ke', 'c0ca!ne', 'w33d', 'm3th', 'h3r0in', 'x4nax', 'xann!es',
    'moll33', 'ecst4sy', '0xy', 'k3t4mine', 'shr00ms', 'l3an',
    'w3ed', 'p0t', 'gr4ss', 'h3rb', 'ch4rlie', 'sn0w', 'bl0w',
    '1ce', 'cr4ck', 'r0ck', 'b4se', 'sp33d', 'ch4lk'
  ],

  // Enhanced drug-related emojis with combinations
  emojis: ['💊', '🍁', '💉', '🌿', '🍄', '🧪', '💎', '❄️', '🟫', '🟪', '🔥', '💨', '🌨️', '⚗️', '🚬', '🧲', '🔬', '💰', '📦', '🎯'],

  // Transaction/distribution terms - enhanced
  transaction: [
    'plug', 'connect', 'dealer', 'supplier', 'delivery', 'drop', 'pickup',
    'stash', 'bag', 'zip', 'brick', 'weight', 'scale', 'move', 'flip',
    'trap', 'serve', 'front', 'spot', 'corner', 'block', 'runner', 'mule',
    'cook', 'lab', 'operation', 'hustle', 'push', 'sling', 'distribute',
    'wholesale', 'retail', 'cut', 'stepped on', 'pure', 'uncut', 'raw'
  ],

  // Enhanced quantities with street terms
  quantities: [
    'gram', 'g', 'eighth', 'quarter', 'half', 'oz', 'ounce', 'pound',
    'key', 'kilo', 'brick', 'slab', 'dime', 'dub', 'twenty', 'fifty',
    'ball', 'teener', 'eight ball', 'quarter piece', 'half piece',
    'zip', 'lb', 'ki', 'bird', 'chicken', 'unit', 'pack', 'bundle'
  ],

  // Enhanced phrases with coded language
  phrases: [
    'good stuff', 'clean product', 'high quality', 'pure', 'fresh batch',
    'new shipment', 'just landed', 'direct from', 'wholesale prices',
    'bulk discount', 'moving fast', 'limited time', 'discreet delivery',
    'top shelf', 'premium grade', 'laboratory tested', 'pharmaceutical grade',
    'straight from source', 'unstepped', 'fishscale', 'fire quality',
    'potent batch', 'clean cook', 'tested clean', 'guaranteed purity'
  ],

  // Enhanced communication terms
  communication: [
    'hit me up', 'dm me', 'text me', 'call me', 'link up', 'meet up',
    'slide through', 'come through', 'pull up', 'swing by', 'stop by',
    'holler', 'reach out', 'get at me', 'drop a line', 'ping me',
    'contact', 'touch base', 'coordinate', 'arrange', 'set something up'
  ],

  // New: Time-sensitive terms
  urgency: [
    'asap', 'urgent', 'need now', 'emergency', 'running low', 'dry',
    'desperate', 'quick turnaround', 'rush order', 'priority',
    'time sensitive', 'before weekend', 'tonight', 'today only'
  ],

  // New: Money/payment terms
  payment: [
    'cash only', 'crypto', 'bitcoin', 'venmo', 'cashapp', 'zelle',
    'wire transfer', 'money order', 'prepaid', 'gift cards',
    'no trace', 'clean money', 'laundered', 'dirty money'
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
  '🟪': 'lean',
  '🔥': 'fire quality',
  '💨': 'smoke',
  '🌨️': 'snow cocaine',
  '⚗️': 'laboratory',
  '🚬': 'smoking',
  '🧲': 'attraction',
  '🔬': 'lab tested',
  '💰': 'money',
  '📦': 'package',
  '🎯': 'target'
};

// Multi-language support
export const MULTILINGUAL_TERMS = {
  spanish: {
    cocaine: ['cocaína', 'coca', 'perico', 'nieve', 'blanca', 'polvo'],
    marijuana: ['marihuana', 'hierba', 'mota', 'yerba', 'verde'],
    heroin: ['heroína', 'caballo', 'morena', 'negra'],
    methamphetamine: ['metanfetamina', 'cristal', 'hielo'],
    transaction: ['dealer', 'conexión', 'entrega', 'venta', 'proveedor']
  },
  french: {
    cocaine: ['cocaïne', 'coke', 'poudre', 'blanche'],
    marijuana: ['cannabis', 'herbe', 'beuh', 'marie-jeanne'],
    heroin: ['héroïne', 'cheval', 'brune'],
    transaction: ['dealer', 'fournisseur', 'livraison', 'vente']
  },
  german: {
    cocaine: ['kokain', 'koks', 'schnee', 'pulver'],
    marijuana: ['cannabis', 'gras', 'weed', 'kraut'],
    heroin: ['heroin', 'pferd', 'braun'],
    transaction: ['dealer', 'lieferant', 'verkauf', 'lieferung']
  }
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
