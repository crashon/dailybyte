import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Scale, TrendingUp, Users, BarChart3 } from "lucide-react";

export default function ABTesting() {
  const [selectedContentA, setSelectedContentA] = useState<string>("");
  const [selectedContentB, setSelectedContentB] = useState<string>("");
  const [comparisonType, setComparisonType] = useState<string>("ai_vs_human");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: content, isLoading: contentLoading } = useQuery({
    queryKey: ['/api/content'],
  });

  const { data: evaluations } = useQuery({
    queryKey: ['/api/evaluations'],
  });

  const { data: comparisons } = useQuery({
    queryKey: ['/api/comparisons'],
  });

  const createComparisonMutation = useMutation({
    mutationFn: async (comparisonData: { contentAId: string; contentBId: string; comparisonType: string }) => {
      const response = await apiRequest('POST', '/api/comparison', comparisonData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Comparison Created",
        description: "A/B comparison has been set up successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/comparisons'] });
      setSelectedContentA("");
      setSelectedContentB("");
    },
    onError: () => {
      toast({
        title: "Comparison Failed",
        description: "Failed to create A/B comparison. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getContentWithEvaluation = () => {
    if (!content || !evaluations) return [];
    
    return content
      .filter((item: any) => {
        const evaluation = evaluations.find((evaluation: any) => evaluation.contentId === item.id);
        return evaluation && evaluation.processingStatus === 'completed';
      })
      .map((item: any) => {
        const evaluation = evaluations.find((evaluation: any) => evaluation.contentId === item.id);
        return { ...item, evaluation };
      });
  };

  const handleCreateComparison = () => {
    if (!selectedContentA || !selectedContentB) {
      toast({
        title: "Selection Required",
        description: "Please select both content items for comparison.",
        variant: "destructive",
      });
      return;
    }

    if (selectedContentA === selectedContentB) {
      toast({
        title: "Invalid Selection",
        description: "Please select different content items for comparison.",
        variant: "destructive",
      });
      return;
    }

    createComparisonMutation.mutate({
      contentAId: selectedContentA,
      contentBId: selectedContentB,
      comparisonType,
    });
  };

  const renderComparisonCard = (contentId: string, label: string, variant: "A" | "B") => {
    const contentWithEval = getContentWithEvaluation();
    const selectedContent = contentWithEval.find((item: any) => item.id === contentId);
    
    if (!selectedContent) {
      return (
        <Card className="h-full">
          <CardContent className="p-6 flex items-center justify-center h-48">
            <div className="text-center text-muted-foreground">
              <Scale className="mx-auto mb-4 w-8 h-8" />
              <p>Select content for Version {variant}</p>
            </div>
          </CardContent>
        </Card>
      );
    }

    const evaluation = selectedContent.evaluation;
    const isAI = variant === "A"; // Assume A is AI, B is Human for demo

    return (
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Version {variant}</CardTitle>
            <Badge variant={isAI ? "default" : "secondary"}>
              {isAI ? "AI Generated" : "Comparison"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="font-medium text-sm truncate" data-testid={`content-name-${variant}`}>
                {selectedContent.originalName}
              </div>
              <div className="text-xs text-muted-foreground">
                {selectedContent.contentType} • {(selectedContent.size / 1024 / 1024).toFixed(1)} MB
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Overall Score</div>
                <div className="font-semibold text-lg" data-testid={`score-${variant}`}>
                  {evaluation.overallScore.toFixed(1)}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Content Type</div>
                <div className="font-semibold text-lg capitalize">
                  {selectedContent.contentType}
                </div>
              </div>
            </div>

            {/* Sample metrics based on content type */}
            {selectedContent.contentType === 'text' && evaluation.metrics && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Creativity</span>
                  <span>{evaluation.metrics.creativity?.toFixed(1) || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Consistency</span>
                  <span>{evaluation.metrics.consistency?.toFixed(1) || 'N/A'}</span>
                </div>
              </div>
            )}

            <Progress value={(evaluation.overallScore / 5) * 100} />
          </div>
        </CardContent>
      </Card>
    );
  };

  if (contentLoading) {
    return (
      <div className="space-y-6" data-testid="ab-testing-loading">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-muted rounded w-1/4"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-32 bg-muted rounded"></div>
                <div className="h-32 bg-muted rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const availableContent = getContentWithEvaluation();

  return (
    <div className="space-y-8" data-testid="ab-testing">
      {/* Setup New Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Scale className="mr-2" />
            A/B Testing & Comparison Tools
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Content A</label>
                <Select value={selectedContentA} onValueChange={setSelectedContentA}>
                  <SelectTrigger data-testid="select-content-a">
                    <SelectValue placeholder="Select first content" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableContent.map((item: any) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.originalName} ({item.contentType})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Content B</label>
                <Select value={selectedContentB} onValueChange={setSelectedContentB}>
                  <SelectTrigger data-testid="select-content-b">
                    <SelectValue placeholder="Select second content" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableContent.map((item: any) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.originalName} ({item.contentType})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Comparison Type</label>
                <Select value={comparisonType} onValueChange={setComparisonType}>
                  <SelectTrigger data-testid="select-comparison-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ai_vs_human">AI vs Human</SelectItem>
                    <SelectItem value="ai_vs_ai">AI vs AI</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              onClick={handleCreateComparison}
              disabled={!selectedContentA || !selectedContentB || createComparisonMutation.isPending}
              className="w-full"
              data-testid="button-create-comparison"
            >
              {createComparisonMutation.isPending ? "Creating..." : "Create A/B Comparison"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Preview */}
      {(selectedContentA || selectedContentB) && (
        <Card>
          <CardHeader>
            <CardTitle>Comparison Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {renderComparisonCard(selectedContentA, "Version A", "A")}
              {renderComparisonCard(selectedContentB, "Version B", "B")}
            </div>

            {selectedContentA && selectedContentB && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h5 className="font-semibold mb-3">Quick Comparison</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {selectedContentA && selectedContentB ? "Ready" : "N/A"}
                    </div>
                    <div className="text-muted-foreground">Comparison Status</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-teal-600">
                      {comparisonType.replace('_', ' ').toUpperCase()}
                    </div>
                    <div className="text-muted-foreground">Comparison Type</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-amber-600">
                      {availableContent.length}
                    </div>
                    <div className="text-muted-foreground">Available Content</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Comparisons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2" />
            Recent Comparisons
          </CardTitle>
        </CardHeader>
        <CardContent>
          {comparisons && Array.isArray(comparisons) && comparisons.length > 0 ? (
            <div className="space-y-4">
              {Array.isArray(comparisons) ? comparisons.slice(0, 5).map((comparison: any) => (
                <div 
                  key={comparison.id} 
                  className="flex items-center justify-between p-4 border rounded-lg"
                  data-testid={`comparison-${comparison.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-primary rounded"></div>
                      <span className="text-sm font-medium">A vs B</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {comparison.comparisonType.replace('_', ' ').toUpperCase()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(comparison.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">
                      Completed
                    </Badge>
                    <Button variant="ghost" size="sm" data-testid={`button-view-${comparison.id}`}>
                      View Results
                    </Button>
                  </div>
                </div>
              )) : null}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-comparisons">
              <Scale className="mx-auto mb-4 w-12 h-12" />
              <p>No comparisons created yet.</p>
              <p className="text-sm mt-1">Create your first A/B comparison above.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
