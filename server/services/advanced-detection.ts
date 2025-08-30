import { preprocessText, extractWords } from '../utils/text-processor';
import { 
  getAllDrugTerms, 
  getHighRiskTerms, 
  getSuspiciousTerms,
  DRUG_SLANG_DICTIONARY,
  EMOJI_MAPPINGS,
  MULTILINGUAL_TERMS 
} from './slang-dictionary';

export interface AdvancedDetectionResult {
  classification: 'Safe' | 'Suspicious' | 'High Risk';
  confidence: number;
  flaggedTerms: string[];
  explanation: string;
  highlightedContent?: string;
  riskFactors: {
    drugTerms: number;
    transactionLanguage: number;
    urgencyIndicators: number;
    paymentMethods: number;
    obfuscation: number;
    multilingualTerms: number;
  };
  modelVersion: string;
}

export class AdvancedDetectionEngine {
  private modelVersion = 'hybrid-v2';
  
  // Advanced pattern weights for hybrid scoring
  private readonly weights = {
    highRiskDrugs: 35,
    suspiciousDrugs: 25,
    transaction: 20,
    urgency: 15,
    payment: 18,
    obfuscation: 12,
    multilingual: 10,
    communication: 8,
    quantities: 15,
    phrases: 12,
    emojis: 22
  };

  async analyzeText(text: string, includeHighlighting: boolean = true): Promise<AdvancedDetectionResult> {
    const originalText = text;
    const processedText = preprocessText(text);
    const words = extractWords(processedText);
    
    const analysis = this.performHybridAnalysis(originalText, processedText, words);
    const riskScore = this.calculateAdvancedRiskScore(analysis);
    const classification = this.classifyRisk(riskScore, analysis);
    const confidence = this.calculateConfidence(riskScore, analysis);
    const explanation = this.generateAdvancedExplanation(classification, analysis, riskScore);
    
    let highlightedContent: string | undefined;
    if (includeHighlighting) {
      highlightedContent = this.highlightRiskyTerms(originalText, analysis.flaggedTerms);
    }

    return {
      classification,
      confidence,
      flaggedTerms: Array.from(new Set(analysis.flaggedTerms)),
      explanation,
      highlightedContent,
      riskFactors: analysis.riskFactors,
      modelVersion: this.modelVersion
    };
  }

  private performHybridAnalysis(originalText: string, processedText: string, words: string[]) {
    const flaggedTerms: string[] = [];
    const termCounts: Record<string, number> = {};
    const riskFactors = {
      drugTerms: 0,
      transactionLanguage: 0,
      urgencyIndicators: 0,
      paymentMethods: 0,
      obfuscation: 0,
      multilingualTerms: 0
    };

    // Check all categories with enhanced scoring
    this.checkDrugTerms(processedText, originalText, flaggedTerms, termCounts, riskFactors);
    this.checkTransactionTerms(processedText, flaggedTerms, termCounts, riskFactors);
    this.checkUrgencyTerms(processedText, flaggedTerms, termCounts, riskFactors);
    this.checkPaymentTerms(processedText, flaggedTerms, termCounts, riskFactors);
    this.checkObfuscation(processedText, originalText, flaggedTerms, termCounts, riskFactors);
    this.checkMultilingualTerms(processedText, flaggedTerms, termCounts, riskFactors);
    this.checkEmojis(originalText, flaggedTerms, termCounts);
    this.checkCommunicationTerms(processedText, flaggedTerms, termCounts);
    this.checkQuantities(processedText, flaggedTerms, termCounts);
    this.checkPhrases(processedText, flaggedTerms, termCounts);

    return { flaggedTerms, termCounts, riskFactors };
  }

  private checkDrugTerms(processedText: string, originalText: string, flaggedTerms: string[], termCounts: Record<string, number>, riskFactors: any) {
    const allDrugTerms = getAllDrugTerms();
    const highRiskTerms = getHighRiskTerms();
    const suspiciousTerms = getSuspiciousTerms();

    allDrugTerms.forEach(term => {
      const termRegex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = processedText.match(termRegex) || originalText.match(termRegex);
      if (matches) {
        flaggedTerms.push(term);
        termCounts[term] = matches.length;
        
        if (highRiskTerms.includes(term)) {
          riskFactors.drugTerms += matches.length * 3;
        } else if (suspiciousTerms.includes(term)) {
          riskFactors.drugTerms += matches.length * 2;
        } else {
          riskFactors.drugTerms += matches.length;
        }
      }
    });
  }

  private checkTransactionTerms(processedText: string, flaggedTerms: string[], termCounts: Record<string, number>, riskFactors: any) {
    DRUG_SLANG_DICTIONARY.transaction.forEach(term => {
      if (processedText.includes(term)) {
        flaggedTerms.push(term);
        termCounts[term] = (termCounts[term] || 0) + 1;
        riskFactors.transactionLanguage++;
      }
    });
  }

  private checkUrgencyTerms(processedText: string, flaggedTerms: string[], termCounts: Record<string, number>, riskFactors: any) {
    DRUG_SLANG_DICTIONARY.urgency.forEach(term => {
      if (processedText.includes(term)) {
        flaggedTerms.push(term);
        termCounts[term] = (termCounts[term] || 0) + 1;
        riskFactors.urgencyIndicators++;
      }
    });
  }

  private checkPaymentTerms(processedText: string, flaggedTerms: string[], termCounts: Record<string, number>, riskFactors: any) {
    DRUG_SLANG_DICTIONARY.payment.forEach(term => {
      if (processedText.includes(term)) {
        flaggedTerms.push(term);
        termCounts[term] = (termCounts[term] || 0) + 1;
        riskFactors.paymentMethods++;
      }
    });
  }

  private checkObfuscation(processedText: string, originalText: string, flaggedTerms: string[], termCounts: Record<string, number>, riskFactors: any) {
    DRUG_SLANG_DICTIONARY.obfuscated.forEach(term => {
      const termRegex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      if (processedText.match(termRegex) || originalText.match(termRegex)) {
        flaggedTerms.push(term);
        termCounts[term] = (termCounts[term] || 0) + 1;
        riskFactors.obfuscation++;
      }
    });

    // Check for excessive special characters (potential obfuscation)
    const specialCharCount = (originalText.match(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/g) || []).length;
    if (specialCharCount > originalText.length * 0.1) {
      riskFactors.obfuscation += 2;
    }
  }

  private checkMultilingualTerms(processedText: string, flaggedTerms: string[], termCounts: Record<string, number>, riskFactors: any) {
    Object.values(MULTILINGUAL_TERMS).forEach(languageTerms => {
      Object.values(languageTerms).forEach(termList => {
        termList.forEach((term: string) => {
          if (processedText.includes(term)) {
            flaggedTerms.push(term);
            termCounts[term] = (termCounts[term] || 0) + 1;
            riskFactors.multilingualTerms++;
          }
        });
      });
    });
  }

  private checkEmojis(originalText: string, flaggedTerms: string[], termCounts: Record<string, number>) {
    Object.keys(EMOJI_MAPPINGS).forEach((emoji: string) => {
      if (originalText.includes(emoji)) {
        flaggedTerms.push(emoji);
        termCounts[emoji] = (termCounts[emoji] || 0) + 1;
      }
    });
  }

  private checkCommunicationTerms(processedText: string, flaggedTerms: string[], termCounts: Record<string, number>) {
    DRUG_SLANG_DICTIONARY.communication.forEach(term => {
      if (processedText.includes(term)) {
        flaggedTerms.push(term);
        termCounts[term] = (termCounts[term] || 0) + 1;
      }
    });
  }

  private checkQuantities(processedText: string, flaggedTerms: string[], termCounts: Record<string, number>) {
    DRUG_SLANG_DICTIONARY.quantities.forEach((term: string) => {
      if (processedText.includes(term)) {
        flaggedTerms.push(term);
        termCounts[term] = (termCounts[term] || 0) + 1;
      }
    });
  }

  private checkPhrases(processedText: string, flaggedTerms: string[], termCounts: Record<string, number>) {
    DRUG_SLANG_DICTIONARY.phrases.forEach((phrase: string) => {
      if (processedText.includes(phrase)) {
        flaggedTerms.push(phrase);
        termCounts[phrase] = (termCounts[phrase] || 0) + 1;
      }
    });
  }

  private calculateAdvancedRiskScore(analysis: any): number {
    let score = 0;
    const { riskFactors, flaggedTerms, termCounts } = analysis;
    
    // Base scoring from risk factors
    score += riskFactors.drugTerms * this.weights.highRiskDrugs;
    score += riskFactors.transactionLanguage * this.weights.transaction;
    score += riskFactors.urgencyIndicators * this.weights.urgency;
    score += riskFactors.paymentMethods * this.weights.payment;
    score += riskFactors.obfuscation * this.weights.obfuscation;
    score += riskFactors.multilingualTerms * this.weights.multilingual;

    // Additional scoring for emojis and combinations
    const emojiCount = flaggedTerms.filter(term => Object.keys(EMOJI_MAPPINGS).includes(term)).length;
    score += emojiCount * this.weights.emojis;

    // Combination bonuses
    if (riskFactors.drugTerms > 0 && riskFactors.transactionLanguage > 0) {
      score += 25; // Drug terms + transaction language
    }
    if (riskFactors.drugTerms > 0 && riskFactors.paymentMethods > 0) {
      score += 20; // Drug terms + payment methods
    }
    if (riskFactors.urgencyIndicators > 0 && riskFactors.transactionLanguage > 0) {
      score += 15; // Urgency + transaction
    }
    if (riskFactors.obfuscation > 2) {
      score += 20; // Heavy obfuscation
    }

    // Multiple term penalty
    if (flaggedTerms.length > 5) {
      score += Math.min(flaggedTerms.length * 3, 30);
    }

    return Math.min(score, 100);
  }

  private classifyRisk(riskScore: number, analysis: any): 'Safe' | 'Suspicious' | 'High Risk' {
    const { riskFactors } = analysis;
    
    // High Risk criteria
    if (riskScore >= 60 || 
        riskFactors.drugTerms >= 3 ||
        (riskFactors.drugTerms >= 1 && riskFactors.transactionLanguage >= 2) ||
        (riskFactors.drugTerms >= 1 && riskFactors.paymentMethods >= 1 && riskFactors.urgencyIndicators >= 1)) {
      return 'High Risk';
    }
    
    // Suspicious criteria
    if (riskScore >= 30 || 
        riskFactors.drugTerms >= 1 ||
        riskFactors.transactionLanguage >= 2 ||
        (riskFactors.transactionLanguage >= 1 && riskFactors.paymentMethods >= 1)) {
      return 'Suspicious';
    }
    
    return 'Safe';
  }

  private calculateConfidence(riskScore: number, analysis: any): number {
    const { flaggedTerms, riskFactors } = analysis;
    
    let confidence = 50; // Base confidence
    
    // Increase confidence based on multiple indicators
    if (riskFactors.drugTerms > 0) confidence += 20;
    if (riskFactors.transactionLanguage > 0) confidence += 15;
    if (riskFactors.paymentMethods > 0) confidence += 12;
    if (riskFactors.urgencyIndicators > 0) confidence += 10;
    if (riskFactors.obfuscation > 0) confidence += 8;
    
    // Boost confidence for combinations
    const combinationCount = Object.values(riskFactors).filter(count => count > 0).length;
    confidence += combinationCount * 5;
    
    // Adjust based on flagged terms count
    confidence += Math.min(flaggedTerms.length * 2, 20);
    
    return Math.min(confidence, 99);
  }

  private generateAdvancedExplanation(
    classification: string,
    analysis: any,
    riskScore: number
  ): string {
    const { riskFactors, flaggedTerms } = analysis;
    const hasEmojis = flaggedTerms.some(term => Object.keys(EMOJI_MAPPINGS).includes(term));
    
    let explanation = '';
    
    if (classification === 'High Risk') {
      explanation = 'High-risk drug-related activity detected with strong indicators: ';
      const indicators = [];
      if (riskFactors.drugTerms > 0) indicators.push('explicit drug terminology');
      if (riskFactors.transactionLanguage > 0) indicators.push('transaction language');
      if (riskFactors.paymentMethods > 0) indicators.push('payment method references');
      if (riskFactors.urgencyIndicators > 0) indicators.push('urgency indicators');
      if (hasEmojis) indicators.push('drug-related emojis');
      if (riskFactors.obfuscation > 0) indicators.push('text obfuscation');
      explanation += indicators.join(', ') + '.';
    } else if (classification === 'Suspicious') {
      explanation = 'Suspicious patterns detected including ';
      const indicators = [];
      if (riskFactors.drugTerms > 0) indicators.push('potential drug references');
      if (riskFactors.transactionLanguage > 0) indicators.push('commercial language');
      if (riskFactors.multilingualTerms > 0) indicators.push('multilingual terms');
      if (hasEmojis) indicators.push('suspicious emojis');
      explanation += indicators.join(', ') + '. Requires further investigation.';
    } else {
      explanation = 'Content appears safe with minimal risk indicators detected.';
    }
    
    if (riskFactors.multilingualTerms > 0) {
      explanation += ' Multilingual terms detected, increasing complexity.';
    }
    
    if (flaggedTerms.length > 5) {
      explanation += ' Multiple flagged terms significantly increase suspicion level.';
    }
    
    return explanation;
  }

  private highlightRiskyTerms(originalText: string, flaggedTerms: string[]): string {
    let highlighted = originalText;
    
    // Sort by length descending to avoid partial replacements
    const sortedTerms = flaggedTerms.sort((a, b) => b.length - a.length);
    
    sortedTerms.forEach(term => {
      if (Object.keys(EMOJI_MAPPINGS).includes(term)) {
        // Highlight emojis
        highlighted = highlighted.replace(
          new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
          `<mark class="risk-emoji">${term}</mark>`
        );
      } else {
        // Highlight text terms
        highlighted = highlighted.replace(
          new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'),
          `<mark class="risk-term">$&</mark>`
        );
      }
    });
    
    return highlighted;
  }

  async analyzeBulkText(texts: string[]): Promise<{
    results: Array<AdvancedDetectionResult & { originalText: string }>;
    summary: {
      total: number;
      safe: number;
      suspicious: number;
      highRisk: number;
      averageConfidence: number;
      topRiskFactors: Array<{ factor: string; count: number }>;
    };
  }> {
    const results = await Promise.all(
      texts.map(async text => ({
        ...(await this.analyzeText(text)),
        originalText: text
      }))
    );
    
    const summary = {
      total: results.length,
      safe: results.filter(r => r.classification === 'Safe').length,
      suspicious: results.filter(r => r.classification === 'Suspicious').length,
      highRisk: results.filter(r => r.classification === 'High Risk').length,
      averageConfidence: results.reduce((sum, r) => sum + r.confidence, 0) / results.length,
      topRiskFactors: this.calculateTopRiskFactors(results)
    };
    
    return { results, summary };
  }

  private calculateTopRiskFactors(results: Array<AdvancedDetectionResult & { originalText: string }>): Array<{ factor: string; count: number }> {
    const factorCounts: Record<string, number> = {};
    
    results.forEach(result => {
      Object.entries(result.riskFactors).forEach(([factor, count]) => {
        if (typeof count === 'number' && count > 0) {
          factorCounts[factor] = (factorCounts[factor] || 0) + count;
        }
      });
    });
    
    return Object.entries(factorCounts)
      .map(([factor, count]) => ({ factor, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }
}

export const advancedDetectionEngine = new AdvancedDetectionEngine();