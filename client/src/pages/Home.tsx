import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Eye, Upload, BarChart3, MessageSquare, Brain, TrendingUp } from "lucide-react";

export function Home() {
  const scrollToDetect = () => {
    const element = document.getElementById("detect");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="min-h-screen cybersec-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div className="text-center">
          {/* Hero Content */}
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Drug Drill
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-4">
              Detect Drug Sales in Encrypted Platforms
            </p>
            <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
              AI-powered detection of suspicious activity in chats and forums. Advanced pattern recognition for cybersecurity professionals.
            </p>

            {/* Hero Illustration */}
            <div className="relative max-w-md mx-auto mb-12">
              {/* Central shield icon representing security */}
              <div className="w-32 h-32 mx-auto mb-8 relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-full opacity-20 animate-pulse"></div>
                <div className="relative w-full h-full bg-card border border-border rounded-full flex items-center justify-center shadow-lg">
                  <Shield className="text-4xl text-primary" size={48} />
                </div>
              </div>
              
              {/* Data flow visualization */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <div className="text-center">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-2 mx-auto">
                    <MessageSquare className="text-muted-foreground" size={20} />
                  </div>
                  <p className="text-xs text-muted-foreground">Chat Data</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-2 mx-auto">
                    <Brain className="text-primary" size={20} />
                  </div>
                  <p className="text-xs text-muted-foreground">AI Analysis</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-2 mx-auto">
                    <TrendingUp className="text-muted-foreground" size={20} />
                  </div>
                  <p className="text-xs text-muted-foreground">Results</p>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <Button 
              onClick={scrollToDetect}
              size="lg"
              className="gradient-bg text-primary-foreground px-8 py-4 text-lg font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
              data-testid="cta-try-detection"
            >
              <Eye className="mr-2" size={20} />
              Try Detection Now
            </Button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
            <Card className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <Eye className="text-primary" size={24} />
                </div>
                <h3 className="text-lg font-semibold mb-2">Advanced Detection</h3>
                <p className="text-muted-foreground">AI-powered analysis of text patterns, slang, and obfuscated terms.</p>
              </CardContent>
            </Card>
            
            <Card className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <Upload className="text-accent" size={24} />
                </div>
                <h3 className="text-lg font-semibold mb-2">Bulk Analysis</h3>
                <p className="text-muted-foreground">Upload files for large-scale detection across multiple conversations.</p>
              </CardContent>
            </Card>
            
            <Card className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <BarChart3 className="text-chart-2" size={24} />
                </div>
                <h3 className="text-lg font-semibold mb-2">Real-time Analytics</h3>
                <p className="text-muted-foreground">Comprehensive dashboards and exportable reports for insights.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
