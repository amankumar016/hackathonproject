import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Loader2, Search, FileText, Upload, Download, FileSpreadsheet, ThumbsUp, ThumbsDown, AlertCircle, CheckCircle, Shield, Zap } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface RiskFactors {
  drugTerms: number;
  transactionLanguage: number;
  urgencyIndicators: number;
  paymentMethods: number;
  obfuscation: number;
  multilingualTerms: number;
}

interface DetectionResult {
  classification: "Safe" | "Suspicious" | "High Risk";
  confidence: number;
  flaggedTerms: string[];
  explanation: string;
  highlightedContent?: string;
  riskFactors: RiskFactors;
  modelVersion: string;
}

interface BulkAnalysisResult {
  results: Array<DetectionResult & { originalText: string }>;
  summary: {
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
    averageConfidence: number;
    topRiskFactors: Array<{ factor: string; count: number }>;
  };
}

export function Detect() {
  const [activeTab, setActiveTab] = useState<"text" | "file">("text");
  const [inputText, setInputText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [bulkResult, setBulkResult] = useState<BulkAnalysisResult | null>(null);
  const { toast } = useToast();

  const textAnalysisMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/analyze-text", { 
        text, 
        includeHighlighting: true 
      });
      return response.json() as Promise<DetectionResult>;
    },
    onSuccess: (data) => {
      setResult(data);
      setBulkResult(null);
      toast({
        title: "Analysis Complete",
        description: `Text classified as ${data.classification} with ${data.confidence}% confidence.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const fileAnalysisMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await fetch("/api/analyze-file", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "File analysis failed");
      }
      
      return response.json() as Promise<BulkAnalysisResult>;
    },
    onSuccess: (data) => {
      setBulkResult(data);
      setResult(null);
      toast({
        title: "File Analysis Complete",
        description: `Analyzed ${data.summary.total} entries. Found ${data.summary.highRisk} high-risk items.`,
      });
    },
    onError: (error) => {
      toast({
        title: "File Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (activeTab === "text") {
      if (!inputText.trim()) {
        toast({
          title: "Input Required",
          description: "Please enter some text to analyze.",
          variant: "destructive",
        });
        return;
      }
      textAnalysisMutation.mutate(inputText);
    } else {
      if (!selectedFile) {
        toast({
          title: "File Required",
          description: "Please select a file to analyze.",
          variant: "destructive",
        });
        return;
      }
      fileAnalysisMutation.mutate(selectedFile);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.txt') && !file.name.endsWith('.csv')) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a .txt or .csv file.",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const exportCSV = async () => {
    try {
      const response = await fetch("/api/export/csv");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'drug-drill-results.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export results.",
        variant: "destructive",
      });
    }
  };

  const getRiskBadgeVariant = (classification: string) => {
    switch (classification) {
      case "Safe":
        return "secondary";
      case "Suspicious":
        return "default";
      case "High Risk":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const isAnalyzing = textAnalysisMutation.isPending || fileAnalysisMutation.isPending;

  return (
    <section id="detect" className="py-20 bg-muted/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 fade-in-up">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <Shield className="text-primary-foreground" size={24} />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">Advanced Detection Engine</h2>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Powered by advanced AI and multilingual pattern recognition to detect drug-related activity with high accuracy
          </p>
        </div>

        {/* Detection Interface */}
        <Card className="shadow-sm">
          <CardContent className="p-8">
            {/* Input Methods */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Button
                  variant={activeTab === "text" ? "default" : "secondary"}
                  onClick={() => setActiveTab("text")}
                  className="flex-1"
                  data-testid="tab-text-input"
                >
                  <FileText className="mr-2" size={16} />
                  Text Input
                </Button>
                <Button
                  variant={activeTab === "file" ? "default" : "secondary"}
                  onClick={() => setActiveTab("file")}
                  className="flex-1"
                  data-testid="tab-file-upload"
                >
                  <Upload className="mr-2" size={16} />
                  File Upload
                </Button>
              </div>

              {/* Text Input Panel */}
              {activeTab === "text" && (
                <div>
                  <label className="block text-sm font-medium mb-2" htmlFor="text-input">
                    Paste suspicious text content:
                  </label>
                  <Textarea
                    id="text-input"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Example: 'hey looking for some 🍁 hit me up if you got good stuff 💊 quick delivery needed'"
                    className="h-40 resize-none"
                    data-testid="input-text-content"
                  />
                </div>
              )}

              {/* File Upload Panel */}
              {activeTab === "file" && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Upload file (.txt, .csv):
                  </label>
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                    <input
                      type="file"
                      id="file-input"
                      className="hidden"
                      accept=".txt,.csv"
                      onChange={handleFileChange}
                      data-testid="input-file-upload"
                    />
                    <div className="text-muted-foreground">
                      <Upload className="mx-auto mb-3" size={32} />
                      {selectedFile ? (
                        <p className="mb-2">Selected: {selectedFile.name}</p>
                      ) : (
                        <p className="mb-2">Drag and drop your file here, or</p>
                      )}
                      <Button
                        variant="link"
                        onClick={() => document.getElementById('file-input')?.click()}
                        data-testid="button-browse-files"
                      >
                        browse files
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Analyze Button */}
            <div className="text-center mb-8">
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                size="lg"
                className="min-w-[120px]"
                data-testid="button-analyze"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 animate-spin" size={16} />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="mr-2" size={16} />
                    Analyze
                  </>
                )}
              </Button>
            </div>

            {/* Enhanced Single Text Results */}
            {result && (
              <div className="space-y-6 slide-in-bottom">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <Zap className="text-primary" size={20} />
                  Advanced Detection Results
                </h3>
                
                <Card className="glass-effect border-2">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge 
                          variant={getRiskBadgeVariant(result.classification)}
                          className="text-sm px-3 py-1"
                          data-testid="result-classification"
                        >
                          {result.classification === "High Risk" && <AlertCircle className="mr-1" size={12} />}
                          {result.classification === "Safe" && <CheckCircle className="mr-1" size={12} />}
                          {result.classification === "Suspicious" && <AlertCircle className="mr-1" size={12} />}
                          {result.classification}
                        </Badge>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Confidence:</span>
                          <Progress value={result.confidence} className="w-20 h-2" />
                          <span className="font-semibold" data-testid="result-confidence">
                            {result.confidence}%
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="secondary" 
                          size="sm"
                          onClick={exportCSV}
                          data-testid="button-export-csv"
                        >
                          <Download className="mr-1" size={14} />
                          Export
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Risk Factors Visualization */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Shield size={16} />
                        Risk Analysis Breakdown
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {Object.entries(result.riskFactors).map(([factor, count]) => (
                          <div key={factor} className="bg-muted/30 p-3 rounded-lg">
                            <div className="text-xs text-muted-foreground capitalize">
                              {factor.replace(/([A-Z])/g, ' $1').toLowerCase()}
                            </div>
                            <div className="text-lg font-semibold text-primary">{count}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    {/* Highlighted Content */}
                    {result.highlightedContent && (
                      <div>
                        <h4 className="font-medium mb-2">Highlighted Content:</h4>
                        <div 
                          className="text-sm bg-muted/50 p-4 rounded-lg highlighted-content border"
                          dangerouslySetInnerHTML={{ __html: result.highlightedContent }}
                        />
                      </div>
                    )}

                    {/* Flagged Terms */}
                    <div>
                      <h4 className="font-medium mb-2">Flagged Terms ({result.flaggedTerms.length}):</h4>
                      <div className="flex flex-wrap gap-2" data-testid="result-flagged-terms">
                        {result.flaggedTerms.map((term, index) => (
                          <Badge key={index} variant="destructive" className="text-xs">
                            {term}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Analysis Explanation */}
                    <div>
                      <h4 className="font-medium mb-2">AI Analysis Explanation:</h4>
                      <p className="text-muted-foreground text-sm bg-muted/50 p-3 rounded border-l-4 border-primary" data-testid="result-explanation">
                        {result.explanation}
                      </p>
                    </div>

                    {/* Model Information */}
                    <div className="text-xs text-muted-foreground pt-2 border-t">
                      Model: {result.modelVersion} | Analyzed using advanced hybrid detection engine
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Enhanced Bulk Results */}
            {bulkResult && (
              <div className="space-y-6 slide-in-bottom">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <FileSpreadsheet className="text-primary" size={20} />
                  Bulk Analysis Results
                </h3>
                
                <Card className="glass-effect">
                  <CardHeader>
                    <CardTitle>Analysis Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Enhanced Summary Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-muted rounded-lg border-2 border-dashed">
                        <div className="text-3xl font-bold" data-testid="bulk-total">
                          {bulkResult.summary.total}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Analyzed</div>
                      </div>
                      <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-950 rounded-lg border-2 border-emerald-200 dark:border-emerald-800">
                        <div className="text-3xl font-bold text-emerald-600" data-testid="bulk-safe">
                          {bulkResult.summary.safe}
                        </div>
                        <div className="text-sm text-emerald-600">Safe Content</div>
                      </div>
                      <div className="text-center p-4 bg-amber-50 dark:bg-amber-950 rounded-lg border-2 border-amber-200 dark:border-amber-800">
                        <div className="text-3xl font-bold text-amber-600" data-testid="bulk-suspicious">
                          {bulkResult.summary.suspicious}
                        </div>
                        <div className="text-sm text-amber-600">Suspicious</div>
                      </div>
                      <div className="text-center p-4 bg-red-50 dark:bg-red-950 rounded-lg border-2 border-red-200 dark:border-red-800">
                        <div className="text-3xl font-bold text-red-600" data-testid="bulk-high-risk">
                          {bulkResult.summary.highRisk}
                        </div>
                        <div className="text-sm text-red-600">High Risk</div>
                      </div>
                    </div>

                    {/* Average Confidence */}
                    <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Average Confidence Score</span>
                        <div className="flex items-center gap-2">
                          <Progress value={bulkResult.summary.averageConfidence} className="w-32" />
                          <span className="font-bold text-primary">
                            {bulkResult.summary.averageConfidence.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Top Risk Factors */}
                    {bulkResult.summary.topRiskFactors && bulkResult.summary.topRiskFactors.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3">Top Risk Factors Detected</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {bulkResult.summary.topRiskFactors.slice(0, 4).map((factor, index) => (
                            <div key={factor.factor} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                              <span className="text-sm capitalize">
                                {factor.factor.replace(/([A-Z])/g, ' $1').toLowerCase()}
                              </span>
                              <Badge variant="secondary">{factor.count}</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="text-center pt-4 border-t">
                      <Button onClick={exportCSV} size="lg" data-testid="button-download-full-report">
                        <Download className="mr-2" size={16} />
                        Download Detailed Report
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
