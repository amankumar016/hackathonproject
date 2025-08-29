import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { analyzeTextSchema } from "@shared/schema";
import { analyzeText, analyzeBulkText } from "./services/detection";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Analyze single text
  app.post("/api/analyze-text", async (req, res) => {
    try {
      const { text } = analyzeTextSchema.parse(req.body);
      
      const result = analyzeText(text);
      
      // Store result in memory
      await storage.createDetectionResult({
        content: text,
        classification: result.classification,
        confidence: result.confidence,
        flaggedTerms: result.flaggedTerms,
        explanation: result.explanation
      });
      
      res.json(result);
    } catch (error) {
      console.error("Error analyzing text:", error);
      res.status(400).json({ 
        error: error instanceof Error ? error.message : "Invalid request" 
      });
    }
  });

  // Analyze file
  app.post("/api/analyze-file", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const fileContent = req.file.buffer.toString('utf-8');
      let texts: string[] = [];

      // Parse based on file type
      if (req.file.originalname.endsWith('.csv')) {
        // Simple CSV parsing - assume one text per line
        texts = fileContent.split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0);
      } else if (req.file.originalname.endsWith('.txt')) {
        // Split by lines or sentences
        texts = fileContent.split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0);
      } else {
        return res.status(400).json({ error: "Unsupported file type. Please upload .txt or .csv files." });
      }

      if (texts.length === 0) {
        return res.status(400).json({ error: "No valid text content found in file" });
      }

      if (texts.length > 1000) {
        return res.status(400).json({ error: "File contains too many entries. Maximum 1000 entries allowed." });
      }

      const analysis = analyzeBulkText(texts);

      // Store results
      for (const result of analysis.results) {
        await storage.createDetectionResult({
          content: result.originalText,
          classification: result.classification,
          confidence: result.confidence,
          flaggedTerms: result.flaggedTerms,
          explanation: result.explanation
        });
      }

      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing file:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Error processing file" 
      });
    }
  });

  // Get analytics data
  app.get("/api/analytics", async (req, res) => {
    try {
      const stats = await storage.getDetectionStats();
      const recentResults = await storage.getDetectionResults();
      
      // Calculate trends (last 7 days)
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const recentData = recentResults.filter(r => r.createdAt >= weekAgo);
      
      // Group by day
      const dailyStats: Record<string, number> = {};
      recentData.forEach(result => {
        const day = result.createdAt.toISOString().split('T')[0];
        dailyStats[day] = (dailyStats[day] || 0) + 1;
      });

      // Top flagged terms
      const termCounts: Record<string, number> = {};
      recentResults.forEach(result => {
        result.flaggedTerms.forEach(term => {
          termCounts[term] = (termCounts[term] || 0) + 1;
        });
      });

      const topTerms = Object.entries(termCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([term, count]) => ({ term, count }));

      res.json({
        stats,
        dailyStats,
        topTerms,
        recentResults: recentResults.slice(0, 50) // Last 50 results
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ 
        error: "Error fetching analytics data" 
      });
    }
  });

  // Export results as CSV
  app.get("/api/export/csv", async (req, res) => {
    try {
      const results = await storage.getDetectionResults();
      
      let csv = "Content,Classification,Confidence,Flagged Terms,Explanation,Date\n";
      results.forEach(result => {
        const content = `"${result.content.replace(/"/g, '""')}"`;
        const classification = result.classification;
        const confidence = result.confidence;
        const flaggedTerms = `"${result.flaggedTerms.join(', ')}"`;
        const explanation = `"${result.explanation.replace(/"/g, '""')}"`;
        const date = result.createdAt.toISOString();
        
        csv += `${content},${classification},${confidence},${flaggedTerms},${explanation},${date}\n`;
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="drug-drill-results.csv"');
      res.send(csv);
    } catch (error) {
      console.error("Error exporting CSV:", error);
      res.status(500).json({ error: "Error exporting data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
