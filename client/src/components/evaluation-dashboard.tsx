import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, TrendingUp, ThumbsUp, ArrowUp } from "lucide-react";

interface EvaluationDashboardProps {
  contentFilter: string;
}

export default function EvaluationDashboard({ contentFilter }: EvaluationDashboardProps) {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/stats'],
  });

  const { data: evaluations, isLoading: evaluationsLoading } = useQuery({
    queryKey: ['/api/evaluations'],
  });

  const { data: content } = useQuery({
    queryKey: contentFilter === 'all' ? ['/api/content'] : ['/api/content', { type: contentFilter }],
  });

  if (statsLoading || evaluationsLoading) {
    return (
      <div className="space-y-6" data-testid="evaluation-loading">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-muted rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const getContentTypeStats = (type: string) => {
    if (!evaluations) return { count: 0, avgScore: 0 };
    
    const typeEvaluations = evaluations.filter((evaluation: any) => 
      evaluation.contentType === type && evaluation.processingStatus === 'completed'
    );
    
    return {
      count: typeEvaluations.length,
      avgScore: typeEvaluations.length > 0 
        ? typeEvaluations.reduce((sum: number, evaluation: any) => sum + evaluation.overallScore, 0) / typeEvaluations.length
        : 0
    };
  };

  const contentTypeMetrics = [
    { type: 'text', name: 'Text Content', color: 'from-red-500/10 to-red-500/5 border-red-500/20', textColor: 'text-red-500' },
    { type: 'music', name: 'Music Content', color: 'from-teal-600/10 to-teal-600/5 border-teal-600/20', textColor: 'text-teal-600' },
    { type: 'image', name: 'Image Content', color: 'from-slate-700/10 to-slate-700/5 border-slate-700/20', textColor: 'text-slate-700' },
    { type: 'video', name: 'Video Content', color: 'from-amber-500/10 to-amber-500/5 border-amber-500/20', textColor: 'text-amber-500' },
  ];

  return (
    <div className="space-y-8" data-testid="evaluation-dashboard">
      {/* Overall Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-500/10 to-blue-500/5 border border-blue-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-blue-500">Overall Quality Score</h4>
              <Star className="text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-blue-500" data-testid="overall-score">
              {stats?.averageScore || 0}
            </div>
            <div className="text-sm text-muted-foreground">Based on 30-year methodology</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-teal-600/10 to-teal-600/5 border border-teal-600/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-teal-600">Content Processed</h4>
              <TrendingUp className="text-teal-600" />
            </div>
            <div className="text-2xl font-bold text-teal-600" data-testid="processed-count">
              {stats?.totalProcessed || 0}
            </div>
            <div className="text-sm text-muted-foreground">This month</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-slate-700/10 to-slate-700/5 border border-slate-700/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-slate-700">High Quality Rate</h4>
              <ThumbsUp className="text-slate-700" />
            </div>
            <div className="text-2xl font-bold text-slate-700" data-testid="high-quality-rate">
              {stats?.highQualityRate || 0}%
            </div>
            <div className="text-sm text-muted-foreground">Score {'>'} 4.0</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-amber-500">Processing Queue</h4>
              <ArrowUp className="text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-500" data-testid="processing-count">
              {stats?.processingCount || 0}
            </div>
            <div className="text-sm text-muted-foreground">Currently processing</div>
          </CardContent>
        </Card>
      </div>

      {/* Content Type Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Content Type Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {contentTypeMetrics.map((contentType) => {
              const stats = getContentTypeStats(contentType.type);
              
              return (
                <div 
                  key={contentType.type}
                  className={`bg-gradient-to-br ${contentType.color} border rounded-lg p-6`}
                  data-testid={`content-type-${contentType.type}`}
                >
                  <div className="flex items-center mb-4">
                    <div className={`w-3 h-3 rounded mr-3 bg-${contentType.type === 'text' ? 'red-500' : contentType.type === 'music' ? 'teal-600' : contentType.type === 'image' ? 'slate-700' : 'amber-500'}`}></div>
                    <h4 className="font-semibold text-lg">{contentType.name}</h4>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Average Score</span>
                      <div className="flex items-center">
                        <div className="w-24 h-2 bg-muted rounded-full mr-2">
                          <div 
                            className={`h-2 rounded-full bg-${contentType.type === 'text' ? 'red-500' : contentType.type === 'music' ? 'teal-600' : contentType.type === 'image' ? 'slate-700' : 'amber-500'}`}
                            style={{ width: `${(stats.avgScore / 5) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium" data-testid={`avg-score-${contentType.type}`}>
                          {stats.avgScore.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Items Processed</span>
                      <span className="text-sm font-medium" data-testid={`count-${contentType.type}`}>
                        {stats.count}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="text-sm text-muted-foreground">
                      Latest: {stats.count > 0 ? 'Processing completed' : 'No content yet'}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {stats.count > 0 ? 'Professional analysis available' : 'Upload content to begin'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Evaluations */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Evaluations</CardTitle>
        </CardHeader>
        <CardContent>
          {evaluations && Array.isArray(evaluations) && evaluations.length > 0 ? (
            <div className="space-y-3">
              {Array.isArray(evaluations) ? evaluations.slice(0, 5).map((evaluation: any) => (
                <div 
                  key={evaluation.id} 
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  data-testid={`evaluation-${evaluation.id}`}
                >
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded mr-3 ${
                      evaluation.contentType === 'text' ? 'bg-red-500' :
                      evaluation.contentType === 'music' ? 'bg-teal-600' :
                      evaluation.contentType === 'image' ? 'bg-slate-700' :
                      'bg-amber-500'
                    }`}></div>
                    <div>
                      <div className="font-medium text-sm">
                        {evaluation.contentType.charAt(0).toUpperCase() + evaluation.contentType.slice(1)} Content
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(evaluation.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded ${
                      evaluation.processingStatus === 'completed' ? 'bg-green-100 text-green-800' :
                      evaluation.processingStatus === 'processing' ? 'bg-blue-100 text-blue-800' :
                      evaluation.processingStatus === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {evaluation.processingStatus}
                    </span>
                    {evaluation.processingStatus === 'completed' && (
                      <span className="text-sm font-medium">
                        {evaluation.overallScore.toFixed(1)}/5
                      </span>
                    )}
                  </div>
                </div>
              )) : null}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-evaluations">
              <p>No evaluations completed yet.</p>
              <p className="text-sm mt-1">Upload content to begin professional assessment.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
