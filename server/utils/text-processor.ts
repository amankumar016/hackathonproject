import { EMOJI_MAPPINGS } from '../services/slang-dictionary';

export function preprocessText(text: string): string {
  let processed = text.toLowerCase();
  
  // Normalize leetspeak
  processed = normalizeLeetspeak(processed);
  
  // Map emojis to text
  processed = mapEmojisToText(processed);
  
  // Remove special characters but keep spaces
  processed = processed.replace(/[^\w\s]/g, ' ');
  
  // Normalize whitespace
  processed = processed.replace(/\s+/g, ' ').trim();
  
  return processed;
}

function normalizeLeetspeak(text: string): string {
  const leetMappings: Record<string, string> = {
    '0': 'o',
    '1': 'i',
    '3': 'e',
    '4': 'a',
    '5': 's',
    '7': 't',
    '@': 'a',
    '!': 'i',
    '$': 's'
  };
  
  let normalized = text;
  Object.entries(leetMappings).forEach(([leet, normal]) => {
    normalized = normalized.replace(new RegExp(leet, 'g'), normal);
  });
  
  return normalized;
}

function mapEmojisToText(text: string): string {
  let mapped = text;
  Object.entries(EMOJI_MAPPINGS).forEach(([emoji, meaning]) => {
    mapped = mapped.replace(new RegExp(emoji, 'g'), ` ${meaning} `);
  });
  return mapped;
}

export function extractSentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

export function extractWords(text: string): string[] {
  return text
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length > 0);
}
