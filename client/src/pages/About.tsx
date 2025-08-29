import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, Settings, AlertTriangle, Mail, GraduationCap, Shield, BarChart3, AlertCircle } from "lucide-react";

export function About() {
  return (
    <section id="about" className="py-20 bg-muted/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">About Drug Drill</h2>
          <p className="text-lg text-muted-foreground">Understanding our mission and technology</p>
        </div>

        <div className="space-y-12">
          {/* Purpose */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="text-primary mr-3" size={24} />
                Purpose
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Drug Drill is an advanced detection platform designed to identify suspicious drug-related activity across encrypted communication platforms. Our AI-powered system analyzes text patterns, slang terminology, and obfuscated content to help cybersecurity professionals and researchers understand digital drug markets.
              </p>
            </CardContent>
          </Card>

          {/* Technology */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="text-accent mr-3" size={24} />
                Technology
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-muted-foreground">
                <p><strong>Hybrid Detection Engine:</strong> Combines keyword-based detection with machine learning classifiers trained on darknet and forum datasets.</p>
                <p><strong>Text Preprocessing:</strong> Normalizes leetspeak, maps emojis to drug terms, and handles obfuscated content.</p>
                <p><strong>Multi-language Support:</strong> Extensible slang dictionaries for different languages and regions.</p>
                <p><strong>Privacy-First Design:</strong> No user data storage unless explicitly exported by the user.</p>
              </div>
            </CardContent>
          </Card>

          {/* Disclaimers */}
          <Card className="border-destructive/20 bg-destructive/5">
            <CardHeader>
              <CardTitle className="flex items-center text-destructive">
                <AlertTriangle className="mr-3" size={24} />
                Important Disclaimers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-4">
                    <h4 className="font-semibold mb-2 text-foreground flex items-center">
                      <GraduationCap className="mr-2" size={16} />
                      Educational Use Only
                    </h4>
                    <p className="text-muted-foreground">
                      This application is designed for research, educational, and cybersecurity training purposes only. It is not intended for law enforcement operations or surveillance activities.
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-4">
                    <h4 className="font-semibold mb-2 text-foreground flex items-center">
                      <Shield className="mr-2" size={16} />
                      Privacy Protection
                    </h4>
                    <p className="text-muted-foreground">
                      All content analysis is performed locally. We do not store, log, or transmit your input data unless you explicitly choose to export results.
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-4">
                    <h4 className="font-semibold mb-2 text-foreground flex items-center">
                      <AlertCircle className="mr-2" size={16} />
                      Accuracy Limitations
                    </h4>
                    <p className="text-muted-foreground">
                      Detection results may include false positives or false negatives. This tool should not be used as the sole basis for any legal or enforcement decisions.
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-4">
                    <h4 className="font-semibold mb-2 text-foreground flex items-center">
                      <BarChart3 className="mr-2" size={16} />
                      Research Purpose
                    </h4>
                    <p className="text-muted-foreground">
                      This platform is intended to advance understanding of digital communication patterns and improve cybersecurity research methodologies.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-semibold mb-4">Questions or Feedback?</h3>
              <p className="text-muted-foreground mb-6">
                We welcome feedback to improve our detection capabilities and research methodologies.
              </p>
              <Button className="px-6 py-3" data-testid="contact-research-team">
                <Mail className="mr-2" size={16} />
                Contact Research Team
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
