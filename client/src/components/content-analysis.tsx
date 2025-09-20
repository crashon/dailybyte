import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Music, Image, Video, Lightbulb, TrendingUp } from "lucide-react";

interface ContentAnalysisProps {
  contentFilter: string;
}

interface LikertScoreProps {
  label: string;
  score: number;
  maxScore?: number;
}

function LikertScore({ label, score, maxScore = 5 }: LikertScoreProps) {
  const percentage = (score / maxScore) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-medium">{score.toFixed(1)}/{maxScore}</span>
      </div>
      <div className="flex space-x-1">
        {Array.from({ length: maxScore }, (_, i) => (
          <div
            key={i}
            className={`w-8 h-2 rounded ${
              i < Math.floor(score) 
                ? 'bg-primary' 
                : i < score 
                  ? 'bg-primary/60' 
                  : 'bg-muted'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function ContentAnalysis({ contentFilter }: ContentAnalysisProps) {
  const [activeTab, setActiveTab] = useState('text');

  const { data: evaluations, isLoading } = useQuery({
    queryKey: ['/api/evaluations'],
  });

  const { data: content } = useQuery({
    queryKey: ['/api/content'],
  });

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="analysis-loading">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-muted rounded w-1/4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-muted rounded"></div>
                <div className="h-3 bg-muted rounded w-5/6"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getLatestEvaluationByType = (type: string) => {
    if (!evaluations) return null;
    
    return evaluations
      .filter((evaluation: any) => evaluation.contentType === type && evaluation.processingStatus === 'completed')
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  };

  const renderTextAnalysis = () => {
    const evaluation = getLatestEvaluationByType('text');
    if (!evaluation) {
      return (
        <div className="text-center py-8 text-muted-foreground" data-testid="no-text-analysis">
          <FileText className="mx-auto mb-4 w-12 h-12" />
          <p>No text content analysis available.</p>
          <p className="text-sm mt-1">Upload text content to see detailed analysis.</p>
        </div>
      );
    }

    const metrics = evaluation.metrics;
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="text-analysis">
        {/* Evaluation Metrics */}
        <div className="lg:col-span-2">
          <h4 className="font-semibold text-lg mb-4">Automated Metrics & Scoring</h4>
          
          {/* Likert Scale Scoring */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Likert Scale Assessment (1-5)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LikertScore label="Consistency" score={metrics.consistency || 0} />
                <LikertScore label="Creativity" score={metrics.creativity || 0} />
                <LikertScore label="Emotional Depth" score={metrics.emotionalDepth || 0} />
                <LikertScore label="Originality" score={metrics.originalityIndex || 0} />
              </div>
            </CardContent>
          </Card>

          {/* Detailed Metrics Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detailed Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Repetition Pattern</div>
                    <div className="text-sm text-muted-foreground">N-gram Analysis</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.repetitionPattern > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.repetitionPattern?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Sentiment Score</div>
                    <div className="text-sm text-muted-foreground">Emotional Analysis</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.sentimentScore > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.sentimentScore?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Uniqueness Score</div>
                    <div className="text-sm text-muted-foreground">Originality Detection</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.uniquenessScore > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.uniquenessScore?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Engagement Prediction</div>
                    <div className="text-sm text-muted-foreground">Reader Appeal</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.engagementPrediction > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.engagementPrediction?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations Panel */}
        <div>
          <h4 className="font-semibold text-lg mb-4">Improvement Recommendations</h4>
          
          <div className="space-y-4">
            {evaluation.recommendations && evaluation.recommendations.length > 0 ? (
              evaluation.recommendations.map((rec: string, index: number) => (
                <Card key={index} className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4">
                    <div className="flex items-start">
                      <Lightbulb className="text-primary mt-1 mr-3 w-4 h-4" />
                      <div>
                        <h5 className="font-medium text-primary mb-2">
                          Recommendation {index + 1}
                        </h5>
                        <p className="text-sm text-primary/80">{rec}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="bg-muted">
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">
                    No specific recommendations available for this content.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Overall Score */}
            <Card className="border-2">
              <CardContent className="p-4">
                <h5 className="font-medium mb-3">Overall Assessment</h5>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">
                    {evaluation.overallScore.toFixed(1)}
                  </div>
                  <div className="text-sm text-muted-foreground">out of 5.0</div>
                  <Progress value={(evaluation.overallScore / 5) * 100} className="mt-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const renderMusicAnalysis = () => {
    const evaluation = getLatestEvaluationByType('music');
    if (!evaluation) {
      return (
        <div className="text-center py-8 text-muted-foreground" data-testid="no-music-analysis">
          <Music className="mx-auto mb-4 w-12 h-12" />
          <p>No music content analysis available.</p>
          <p className="text-sm mt-1">Upload music content to see detailed analysis.</p>
        </div>
      );
    }

    const metrics = evaluation.metrics;
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="music-analysis">
        <div className="lg:col-span-2">
          <h4 className="font-semibold text-lg mb-4">Music Assessment Metrics</h4>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Quality Dimensions (1-5)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LikertScore label="Creativity" score={metrics.creativity || 0} />
                <LikertScore label="Technical Quality" score={metrics.technicalQuality || 0} />
                <LikertScore label="Emotional Impact" score={metrics.emotionalImpact || 0} />
                <LikertScore label="Diversity" score={metrics.diversity || 0} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Technical Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Melody Creativity</div>
                    <div className="text-sm text-muted-foreground">Originality & Flow</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.melodyCreativity > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.melodyCreativity?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Rhythm Consistency</div>
                    <div className="text-sm text-muted-foreground">Timing & Beat</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.rhythmConsistency > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.rhythmConsistency?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Harmony Score</div>
                    <div className="text-sm text-muted-foreground">Chord Progression</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.harmonyScore > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.harmonyScore?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Production Quality</div>
                    <div className="text-sm text-muted-foreground">Audio Engineering</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.productionQuality > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.productionQuality?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-4">Assessment Results</h4>
          
          <div className="space-y-4">
            {evaluation.recommendations && evaluation.recommendations.length > 0 ? (
              evaluation.recommendations.slice(0, 2).map((rec: string, index: number) => (
                <Card key={index} className="bg-teal-50 border-teal-200">
                  <CardContent className="p-4">
                    <div className="flex items-start">
                      <TrendingUp className="text-teal-600 mt-1 mr-3 w-4 h-4" />
                      <div>
                        <h5 className="font-medium text-teal-600 mb-2">
                          Music Enhancement
                        </h5>
                        <p className="text-sm text-teal-700">{rec}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : null}

            <Card className="border-2">
              <CardContent className="p-4">
                <h5 className="font-medium mb-3">Overall Music Score</h5>
                <div className="text-center">
                  <div className="text-3xl font-bold text-teal-600">
                    {evaluation.overallScore.toFixed(1)}
                  </div>
                  <div className="text-sm text-muted-foreground">out of 5.0</div>
                  <Progress value={(evaluation.overallScore / 5) * 100} className="mt-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const renderImageAnalysis = () => {
    const evaluation = getLatestEvaluationByType('image');
    if (!evaluation) {
      return (
        <div className="text-center py-8 text-muted-foreground" data-testid="no-image-analysis">
          <Image className="mx-auto mb-4 w-12 h-12" />
          <p>No image content analysis available.</p>
          <p className="text-sm mt-1">Upload image content to see detailed analysis.</p>
        </div>
      );
    }

    const metrics = evaluation.metrics;
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="image-analysis">
        <div className="lg:col-span-2">
          <h4 className="font-semibold text-lg mb-4">Image Quality Assessment</h4>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Visual Evaluation (1-5)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LikertScore label="Technical Completeness" score={metrics.technicalCompleteness || 0} />
                <LikertScore label="Artistic Value" score={metrics.artisticValue || 0} />
                <LikertScore label="Originality" score={metrics.originality || 0} />
                <LikertScore label="Visual Quality" score={metrics.visualQuality || 0} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detailed Visual Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Composition</div>
                    <div className="text-sm text-muted-foreground">Layout & Balance</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.composition > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.composition?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Color Harmony</div>
                    <div className="text-sm text-muted-foreground">Palette & Contrast</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.colorHarmony > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.colorHarmony?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Technical Execution</div>
                    <div className="text-sm text-muted-foreground">Skill & Precision</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.technicalExecution > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.technicalExecution?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Creative Concept</div>
                    <div className="text-sm text-muted-foreground">Innovation & Idea</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.creativeConcept > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.creativeConcept?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-4">Visual Assessment</h4>
          
          <div className="space-y-4">
            {evaluation.recommendations && evaluation.recommendations.length > 0 ? (
              evaluation.recommendations.slice(0, 2).map((rec: string, index: number) => (
                <Card key={index} className="bg-slate-50 border-slate-200">
                  <CardContent className="p-4">
                    <div className="flex items-start">
                      <Image className="text-slate-700 mt-1 mr-3 w-4 h-4" />
                      <div>
                        <h5 className="font-medium text-slate-700 mb-2">
                          Visual Enhancement
                        </h5>
                        <p className="text-sm text-slate-600">{rec}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : null}

            <Card className="border-2">
              <CardContent className="p-4">
                <h5 className="font-medium mb-3">Overall Image Score</h5>
                <div className="text-center">
                  <div className="text-3xl font-bold text-slate-700">
                    {evaluation.overallScore.toFixed(1)}
                  </div>
                  <div className="text-sm text-muted-foreground">out of 5.0</div>
                  <Progress value={(evaluation.overallScore / 5) * 100} className="mt-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const renderVideoAnalysis = () => {
    const evaluation = getLatestEvaluationByType('video');
    if (!evaluation) {
      return (
        <div className="text-center py-8 text-muted-foreground" data-testid="no-video-analysis">
          <Video className="mx-auto mb-4 w-12 h-12" />
          <p>No video content analysis available.</p>
          <p className="text-sm mt-1">Upload video content to see detailed analysis.</p>
        </div>
      );
    }

    const metrics = evaluation.metrics;
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="video-analysis">
        <div className="lg:col-span-2">
          <h4 className="font-semibold text-lg mb-4">Video Quality Assessment</h4>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Multi-Dimensional Quality (1-5)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LikertScore label="Visual Quality" score={metrics.visualQuality || 0} />
                <LikertScore label="Narrative Flow" score={metrics.narrativeFlow || 0} />
                <LikertScore label="Engagement" score={metrics.engagement || 0} />
                <LikertScore label="Technical Production" score={metrics.technicalProduction || 0} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Technical Video Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Frame Quality</div>
                    <div className="text-sm text-muted-foreground">Resolution & Clarity</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.frameQuality > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.frameQuality?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Audio Sync</div>
                    <div className="text-sm text-muted-foreground">Sound Alignment</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.audioSync > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.audioSync?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Pacing</div>
                    <div className="text-sm text-muted-foreground">Rhythm & Flow</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.pacing > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.pacing?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Storytelling</div>
                    <div className="text-sm text-muted-foreground">Narrative Quality</div>
                  </div>
                  <Badge variant={metrics.detailedMetrics?.storytelling > 3.5 ? "default" : "secondary"}>
                    {metrics.detailedMetrics?.storytelling?.toFixed(1) || 'N/A'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-4">Video Assessment</h4>
          
          <div className="space-y-4">
            {evaluation.recommendations && evaluation.recommendations.length > 0 ? (
              evaluation.recommendations.slice(0, 2).map((rec: string, index: number) => (
                <Card key={index} className="bg-amber-50 border-amber-200">
                  <CardContent className="p-4">
                    <div className="flex items-start">
                      <Video className="text-amber-600 mt-1 mr-3 w-4 h-4" />
                      <div>
                        <h5 className="font-medium text-amber-600 mb-2">
                          Video Enhancement
                        </h5>
                        <p className="text-sm text-amber-700">{rec}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : null}

            <Card className="border-2">
              <CardContent className="p-4">
                <h5 className="font-medium mb-3">Overall Video Score</h5>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-600">
                    {evaluation.overallScore.toFixed(1)}
                  </div>
                  <div className="text-sm text-muted-foreground">out of 5.0</div>
                  <Progress value={(evaluation.overallScore / 5) * 100} className="mt-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6" data-testid="content-analysis">
      <Card>
        <CardHeader>
          <CardTitle>Detailed Content Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="text" data-testid="tab-text">Text Analysis</TabsTrigger>
              <TabsTrigger value="music" data-testid="tab-music">Music Assessment</TabsTrigger>
              <TabsTrigger value="image" data-testid="tab-image">Image Evaluation</TabsTrigger>
              <TabsTrigger value="video" data-testid="tab-video">Video Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="mt-6">
              {renderTextAnalysis()}
            </TabsContent>

            <TabsContent value="music" className="mt-6">
              {renderMusicAnalysis()}
            </TabsContent>

            <TabsContent value="image" className="mt-6">
              {renderImageAnalysis()}
            </TabsContent>

            <TabsContent value="video" className="mt-6">
              {renderVideoAnalysis()}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
