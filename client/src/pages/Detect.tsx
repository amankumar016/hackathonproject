import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, FileText, Upload, Download, FileSpreadsheet } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DetectionResult {
  classification: "Safe" | "Suspicious" | "High Risk";
  confidence: number;
  flaggedTerms: string[];
  explanation: string;
}

interface BulkAnalysisResult {
  results: Array<DetectionResult & { originalText: string }>;
  summary: {
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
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
      const response = await apiRequest("POST", "/api/analyze-text", { text });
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Content Detection</h2>
          <p className="text-lg text-muted-foreground">Analyze text for suspicious drug-related activity</p>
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

            {/* Single Text Results */}
            {result && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold">Detection Results</h3>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                      <div className="flex items-center gap-3 mb-3 sm:mb-0">
                        <Badge 
                          variant={getRiskBadgeVariant(result.classification)}
                          className="text-sm"
                          data-testid="result-classification"
                        >
                          {result.classification}
                        </Badge>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Confidence:</span>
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
                          CSV
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Flagged Terms:</h4>
                        <div className="flex flex-wrap gap-2" data-testid="result-flagged-terms">
                          {result.flaggedTerms.map((term, index) => (
                            <Badge key={index} variant="destructive" className="text-xs">
                              {term}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Analysis Explanation:</h4>
                        <p className="text-muted-foreground text-sm bg-muted/50 p-3 rounded" data-testid="result-explanation">
                          {result.explanation}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Bulk Results */}
            {bulkResult && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold">Bulk Analysis Results</h3>
                
                <Card>
                  <CardContent className="p-6">
                    <h4 className="font-medium mb-4">Analysis Summary</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div className="text-center p-4 bg-muted rounded-lg">
                        <div className="text-2xl font-bold" data-testid="bulk-total">
                          {bulkResult.summary.total}
                        </div>
                        <div className="text-sm text-muted-foreground">Total</div>
                      </div>
                      <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-950 rounded-lg">
                        <div className="text-2xl font-bold text-emerald-600" data-testid="bulk-safe">
                          {bulkResult.summary.safe}
                        </div>
                        <div className="text-sm text-emerald-600">Safe</div>
                      </div>
                      <div className="text-center p-4 bg-amber-50 dark:bg-amber-950 rounded-lg">
                        <div className="text-2xl font-bold text-amber-600" data-testid="bulk-suspicious">
                          {bulkResult.summary.suspicious}
                        </div>
                        <div className="text-sm text-amber-600">Suspicious</div>
                      </div>
                      <div className="text-center p-4 bg-red-50 dark:bg-red-950 rounded-lg">
                        <div className="text-2xl font-bold text-red-600" data-testid="bulk-high-risk">
                          {bulkResult.summary.highRisk}
                        </div>
                        <div className="text-sm text-red-600">High Risk</div>
                      </div>
                    </div>
                    <div className="text-center">
                      <Button onClick={exportCSV} data-testid="button-download-full-report">
                        <Download className="mr-2" size={16} />
                        Download Full Report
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
