import { preprocessText, extractWords } from '../utils/text-processor';
import { 
  getAllDrugTerms, 
  getHighRiskTerms, 
  getSuspiciousTerms,
  DRUG_SLANG_DICTIONARY,
  EMOJI_MAPPINGS 
} from './slang-dictionary';

export interface DetectionResult {
  classification: 'Safe' | 'Suspicious' | 'High Risk';
  confidence: number;
  flaggedTerms: string[];
  explanation: string;
}

export function analyzeText(text: string): DetectionResult {
  const originalText = text;
  const processedText = preprocessText(text);
  const words = extractWords(processedText);
  
  const flaggedTerms: string[] = [];
  const termCounts: Record<string, number> = {};
  
  // Check for drug terms
  const allDrugTerms = getAllDrugTerms();
  const highRiskTerms = getHighRiskTerms();
  const suspiciousTerms = getSuspiciousTerms();
  
  // Find drug-related terms
  allDrugTerms.forEach(term => {
    const termRegex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    if (processedText.match(termRegex) || originalText.match(termRegex)) {
      flaggedTerms.push(term);
      termCounts[term] = (termCounts[term] || 0) + 1;
    }
  });
  
  // Check for emojis in original text
  Object.keys(EMOJI_MAPPINGS).forEach(emoji => {
    if (originalText.includes(emoji)) {
      flaggedTerms.push(emoji);
      termCounts[emoji] = (termCounts[emoji] || 0) + 1;
    }
  });
  
  // Check transaction terms
  DRUG_SLANG_DICTIONARY.transaction.forEach(term => {
    if (processedText.includes(term)) {
      flaggedTerms.push(term);
      termCounts[term] = (termCounts[term] || 0) + 1;
    }
  });
  
  // Check communication terms
  DRUG_SLANG_DICTIONARY.communication.forEach(term => {
    if (processedText.includes(term)) {
      flaggedTerms.push(term);
      termCounts[term] = (termCounts[term] || 0) + 1;
    }
  });
  
  // Calculate risk score
  let riskScore = 0;
  let highRiskCount = 0;
  let suspiciousCount = 0;
  let transactionCount = 0;
  
  flaggedTerms.forEach(term => {
    if (highRiskTerms.includes(term) || Object.keys(EMOJI_MAPPINGS).includes(term)) {
      highRiskCount += termCounts[term] || 1;
      riskScore += 30;
    } else if (suspiciousTerms.includes(term)) {
      suspiciousCount += termCounts[term] || 1;
      riskScore += 20;
    } else if (DRUG_SLANG_DICTIONARY.transaction.includes(term)) {
      transactionCount += termCounts[term] || 1;
      riskScore += 15;
    } else if (DRUG_SLANG_DICTIONARY.communication.includes(term)) {
      riskScore += 10;
    }
  });
  
  // Bonus scoring for combinations
  if (highRiskCount > 0 && transactionCount > 0) {
    riskScore += 20; // Drug terms + transaction language
  }
  if (suspiciousCount > 0 && transactionCount > 0) {
    riskScore += 15;
  }
  if (flaggedTerms.length > 3) {
    riskScore += 10; // Multiple terms
  }
  
  // Determine classification and confidence
  let classification: 'Safe' | 'Suspicious' | 'High Risk';
  let confidence: number;
  let explanation: string;
  
  if (riskScore >= 50 || highRiskCount >= 2) {
    classification = 'High Risk';
    confidence = Math.min(85 + Math.floor(riskScore / 10), 99);
    explanation = generateExplanation('high', flaggedTerms, highRiskCount, transactionCount);
  } else if (riskScore >= 25 || suspiciousCount >= 2 || (suspiciousCount >= 1 && transactionCount >= 1)) {
    classification = 'Suspicious';
    confidence = Math.min(60 + Math.floor(riskScore / 5), 85);
    explanation = generateExplanation('suspicious', flaggedTerms, highRiskCount, transactionCount);
  } else if (flaggedTerms.length > 0) {
    classification = 'Suspicious';
    confidence = Math.min(40 + Math.floor(riskScore / 3), 65);
    explanation = generateExplanation('low', flaggedTerms, highRiskCount, transactionCount);
  } else {
    classification = 'Safe';
    confidence = 95;
    explanation = 'No drug-related terms or suspicious patterns detected.';
  }
  
  return {
    classification,
    confidence,
    flaggedTerms: [...new Set(flaggedTerms)], // Remove duplicates
    explanation
  };
}

function generateExplanation(
  riskLevel: 'high' | 'suspicious' | 'low',
  flaggedTerms: string[],
  highRiskCount: number,
  transactionCount: number
): string {
  const hasEmojis = flaggedTerms.some(term => Object.keys(EMOJI_MAPPINGS).includes(term));
  const hasTransaction = transactionCount > 0;
  
  let explanation = '';
  
  if (riskLevel === 'high') {
    explanation = 'High-risk drug terminology detected';
    if (hasEmojis) explanation += ' including drug-related emojis';
    if (hasTransaction) explanation += ' combined with transaction language';
    explanation += '. Pattern strongly suggests drug-related activity.';
  } else if (riskLevel === 'suspicious') {
    explanation = 'Suspicious drug-related terms detected';
    if (hasEmojis) explanation += ' with drug-related symbols';
    if (hasTransaction) explanation += ' alongside transaction indicators';
    explanation += '. Requires further investigation.';
  } else {
    explanation = 'Limited drug-related terminology detected. May be casual reference or false positive.';
  }
  
  if (flaggedTerms.length > 3) {
    explanation += ' Multiple flagged terms increase suspicion level.';
  }
  
  return explanation;
}

export function analyzeBulkText(texts: string[]): {
  results: Array<DetectionResult & { originalText: string }>;
  summary: {
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
  };
} {
  const results = texts.map(text => ({
    ...analyzeText(text),
    originalText: text
  }));
  
  const summary = {
    total: results.length,
    safe: results.filter(r => r.classification === 'Safe').length,
    suspicious: results.filter(r => r.classification === 'Suspicious').length,
    highRisk: results.filter(r => r.classification === 'High Risk').length
  };
  
  return { results, summary };
}
