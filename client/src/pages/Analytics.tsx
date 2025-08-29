import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface AnalyticsData {
  stats: {
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
  };
  dailyStats: Record<string, number>;
  topTerms: Array<{ term: string; count: number }>;
}

export function Analytics() {
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return (
      <section id="analytics" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Analytics Dashboard</h2>
            <p className="text-lg text-muted-foreground">Detection statistics and trends over time</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6 text-center">
                  <Skeleton className="h-8 w-16 mx-auto mb-2" />
                  <Skeleton className="h-4 w-20 mx-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!analytics) {
    return (
      <section id="analytics" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Analytics Dashboard</h2>
            <p className="text-lg text-muted-foreground">No analytics data available</p>
          </div>
        </div>
      </section>
    );
  }

  const safePercentage = analytics.stats.total > 0 ? (analytics.stats.safe / analytics.stats.total * 100).toFixed(1) : 0;
  const suspiciousPercentage = analytics.stats.total > 0 ? (analytics.stats.suspicious / analytics.stats.total * 100).toFixed(1) : 0;
  const highRiskPercentage = analytics.stats.total > 0 ? (analytics.stats.highRisk / analytics.stats.total * 100).toFixed(1) : 0;

  // Get daily data for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const dailyData = last7Days.map(date => ({
    date,
    count: analytics.dailyStats[date] || 0
  }));

  const maxDaily = Math.max(...dailyData.map(d => d.count));

  return (
    <section id="analytics" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Analytics Dashboard</h2>
          <p className="text-lg text-muted-foreground">Detection statistics and trends over time</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary mb-2" data-testid="stats-total">
                {analytics.stats.total}
              </div>
              <div className="text-sm text-muted-foreground">Total Analyses</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-emerald-600 mb-2" data-testid="stats-safe">
                {analytics.stats.safe}
              </div>
              <div className="text-sm text-muted-foreground">Safe Content</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-amber-600 mb-2" data-testid="stats-suspicious">
                {analytics.stats.suspicious}
              </div>
              <div className="text-sm text-muted-foreground">Suspicious</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-red-600 mb-2" data-testid="stats-high-risk">
                {analytics.stats.highRisk}
              </div>
              <div className="text-sm text-muted-foreground">High Risk</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Risk Distribution Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-emerald-500 rounded"></div>
                    <span className="text-sm">Safe</span>
                  </div>
                  <span className="text-sm font-medium" data-testid="chart-safe-percentage">
                    {safePercentage}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${safePercentage}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-amber-500 rounded"></div>
                    <span className="text-sm">Suspicious</span>
                  </div>
                  <span className="text-sm font-medium" data-testid="chart-suspicious-percentage">
                    {suspiciousPercentage}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-amber-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${suspiciousPercentage}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-sm">High Risk</span>
                  </div>
                  <span className="text-sm font-medium" data-testid="chart-high-risk-percentage">
                    {highRiskPercentage}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${highRiskPercentage}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detection Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Detection Trends (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative h-48 flex items-end justify-between px-4 border-b border-border">
                {dailyData.map((day, index) => (
                  <div key={day.date} className="flex flex-col items-center">
                    <div 
                      className="w-8 bg-chart-1 rounded-t transition-all duration-300"
                      style={{ 
                        height: maxDaily > 0 ? `${(day.count / maxDaily) * 120 + 20}px` : '20px'
                      }}
                      data-testid={`chart-bar-${index}`}
                    ></div>
                    <span className="text-xs text-muted-foreground mt-2">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Flagged Keywords */}
        <Card>
          <CardHeader>
            <CardTitle>Top Flagged Keywords</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {analytics.topTerms.slice(0, 8).map((term, index) => (
                <div key={term.term} className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-lg font-mono mb-2" data-testid={`top-term-${index}`}>
                    {term.term}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {term.count} detections
                  </div>
                </div>
              ))}
            </div>
            {analytics.topTerms.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No flagged terms yet. Analyze some content to see statistics.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
