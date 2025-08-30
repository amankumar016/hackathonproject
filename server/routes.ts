import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { analyzeTextSchema, feedbackSchema, insertUserSchema, loginUserSchema } from "@shared/schema";
import { advancedDetectionEngine } from "./services/advanced-detection";
import { authService } from "./services/auth";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // User Authentication Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Validate input
      const usernameValidation = authService.validateUsername(userData.username);
      if (!usernameValidation.valid) {
        return res.status(400).json({ error: usernameValidation.errors.join(', ') });
      }

      if (!authService.validateEmail(userData.email)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }

      const passwordValidation = authService.validatePassword(userData.password);
      if (!passwordValidation.valid) {
        return res.status(400).json({ error: passwordValidation.errors.join(', ') });
      }

      const result = await authService.registerUser(userData);
      
      if (result.success) {
        res.json({ user: result.user, message: 'User registered successfully' });
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ error: "Invalid registration data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const credentials = loginUserSchema.parse(req.body);
      const result = await authService.loginUser(credentials);
      
      if (result.success) {
        // In a real app, you'd set up sessions or JWT tokens here
        res.json({ user: result.user, message: 'Login successful' });
      } else {
        res.status(401).json({ error: result.error });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ error: "Invalid login data" });
    }
  });

  // Enhanced text analysis with advanced detection
  app.post("/api/analyze-text", async (req, res) => {
    try {
      const { text, userId, includeHighlighting } = analyzeTextSchema.parse(req.body);
      
      const result = await advancedDetectionEngine.analyzeText(text, includeHighlighting);
      
      // Store result in memory
      await storage.createDetectionResult({
        content: text,
        userId: userId || null,
        classification: result.classification,
        confidence: result.confidence,
        flaggedTerms: result.flaggedTerms,
        explanation: result.explanation,
        modelVersion: result.modelVersion,
        highlightedContent: result.highlightedContent || null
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

      const analysis = await advancedDetectionEngine.analyzeBulkText(texts);

      // Store results
      for (const result of analysis.results) {
        await storage.createDetectionResult({
          content: result.originalText,
          userId: null, // File uploads don't have user context by default
          classification: result.classification,
          confidence: result.confidence,
          flaggedTerms: result.flaggedTerms,
          explanation: result.explanation,
          modelVersion: result.modelVersion,
          highlightedContent: result.highlightedContent || null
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

  // Feedback system
  app.post("/api/feedback", async (req, res) => {
    try {
      const feedbackData = feedbackSchema.parse(req.body);
      
      // Verify the detection result exists
      const detectionResult = await storage.getDetectionResult(feedbackData.detectionResultId);
      if (!detectionResult) {
        return res.status(404).json({ error: "Detection result not found" });
      }

      const feedback = await storage.createFeedback({
        detectionResultId: feedbackData.detectionResultId,
        userId: null, // Will be set when user auth is fully implemented
        feedbackType: feedbackData.feedbackType,
        actualClassification: feedbackData.actualClassification || null,
        comments: feedbackData.comments || null
      });

      res.json({ feedback, message: "Feedback submitted successfully" });
    } catch (error) {
      console.error("Error submitting feedback:", error);
      res.status(400).json({ error: "Invalid feedback data" });
    }
  });

  app.get("/api/feedback/:detectionResultId", async (req, res) => {
    try {
      const { detectionResultId } = req.params;
      const feedback = await storage.getFeedback(detectionResultId);
      res.json(feedback);
    } catch (error) {
      console.error("Error fetching feedback:", error);
      res.status(500).json({ error: "Error fetching feedback" });
    }
  });

  // Export results as CSV
  app.get("/api/export/csv", async (req, res) => {
    try {
      const results = await storage.getDetectionResults();
      
      let csv = "Content,Classification,Confidence,Flagged Terms,Explanation,Model Version,Date\n";
      results.forEach(result => {
        const content = `"${result.content.replace(/"/g, '""')}"`;
        const classification = result.classification;
        const confidence = result.confidence;
        const flaggedTerms = `"${result.flaggedTerms.join(', ')}"`;
        const explanation = `"${result.explanation.replace(/"/g, '""')}"`;
        const modelVersion = result.modelVersion || 'hybrid-v1';
        const date = result.createdAt.toISOString();
        
        csv += `${content},${classification},${confidence},${flaggedTerms},${explanation},${modelVersion},${date}\n`;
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
