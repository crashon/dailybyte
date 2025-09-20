import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  FileText, 
  Scale, 
  ChartPie, 
  FileSpreadsheet, 
  FileCode, 
  Calendar,
  Clock
} from "lucide-react";

type ReportTemplate = 'executive' | 'detailed' | 'comparison';
type ExportFormat = 'pdf' | 'excel' | 'csv' | 'json';

interface ReportData {
  stats: any;
  evaluations: any[];
  comparisons: any[];
  content: any[];
}

export default function ExportReports() {
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate>('executive');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf');
  const [isGenerating, setIsGenerating] = useState(false);

  const { toast } = useToast();

  const { data: stats } = useQuery({
    queryKey: ['/api/stats'],
  });

  const { data: evaluations } = useQuery({
    queryKey: ['/api/evaluations'],
  });

  const { data: comparisons } = useQuery({
    queryKey: ['/api/comparisons'],
  });

  const { data: content } = useQuery({
    queryKey: ['/api/content'],
  });

  const reportTemplates = [
    {
      id: 'executive' as const,
      icon: ChartPie,
      title: 'Executive Summary',
      description: 'Key metrics & recommendations',
      color: 'text-primary'
    },
    {
      id: 'detailed' as const,
      icon: FileText,
      title: 'Detailed Analysis',
      description: 'Complete evaluation breakdown',
      color: 'text-red-500'
    },
    {
      id: 'comparison' as const,
      icon: Scale,
      title: 'A/B Comparison',
      description: 'Side-by-side analysis',
      color: 'text-teal-600'
    }
  ];

  const exportFormats = [
    {
      id: 'pdf' as const,
      icon: FileText,
      label: 'PDF',
      color: 'text-red-600',
      description: 'Formatted document'
    },
    {
      id: 'excel' as const,
      icon: FileSpreadsheet,
      label: 'Excel',
      color: 'text-green-600',
      description: 'Spreadsheet format'
    },
    {
      id: 'csv' as const,
      icon: FileSpreadsheet,
      label: 'CSV',
      color: 'text-blue-600',
      description: 'Data export'
    },
    {
      id: 'json' as const,
      icon: FileCode,
      label: 'JSON',
      color: 'text-purple-600',
      description: 'Raw data'
    }
  ];

  const generateReportData = (): ReportData => {
    return {
      stats: stats || {
        totalProcessed: 0,
        averageScore: 0,
        highQualityRate: 0,
        processingCount: 0
      },
      evaluations: evaluations || [],
      comparisons: comparisons || [],
      content: content || []
    };
  };

  const generateExecutiveSummary = (data: ReportData) => {
    const contentTypeStats = ['text', 'music', 'image', 'video'].map(type => {
      const typeEvals = data.evaluations.filter(
        evaluation => evaluation.contentType === type && evaluation.processingStatus === 'completed'
      );
      return {
        type,
        count: typeEvals.length,
        avgScore: typeEvals.length > 0 
          ? typeEvals.reduce((sum, evaluation) => sum + evaluation.overallScore, 0) / typeEvals.length 
          : 0
      };
    });

    return {
      title: 'AI Content Evaluation - Executive Summary',
      generatedAt: new Date().toISOString(),
      summary: {
        totalContent: data.stats.totalProcessed,
        averageQuality: data.stats.averageScore,
        highQualityRate: data.stats.highQualityRate,
        processingQueue: data.stats.processingCount
      },
      contentTypes: contentTypeStats,
      topPerformers: data.evaluations
        .filter(evaluation => evaluation.processingStatus === 'completed')
        .sort((a, b) => b.overallScore - a.overallScore)
        .slice(0, 5),
      recommendations: [
        'Continue focus on high-performing content types',
        'Implement quality improvement strategies for low-scoring content',
        'Expand A/B testing for optimization insights'
      ]
    };
  };

  const generateDetailedReport = (data: ReportData) => {
    return {
      title: 'AI Content Evaluation - Detailed Analysis',
      generatedAt: new Date().toISOString(),
      overview: data.stats,
      evaluations: data.evaluations.map(evaluation => ({
        id: evaluation.id,
        contentType: evaluation.contentType,
        overallScore: evaluation.overallScore,
        processingStatus: evaluation.processingStatus,
        metrics: evaluation.metrics,
        recommendations: evaluation.recommendations,
        createdAt: evaluation.createdAt,
        completedAt: evaluation.completedAt
      })),
      comparisons: data.comparisons,
      methodology: {
        textAnalysis: [
          'Consistency & Logic evaluation',
          'Creativity & Emotional Depth assessment',
          'Commercial Value analysis'
        ],
        musicAnalysis: [
          'Creativity & Diversity scoring',
          'Technical Quality evaluation',
          'Emotional Impact measurement'
        ],
        imageAnalysis: [
          'Technical Completeness review',
          'Artistic Value assessment',
          'Originality scoring'
        ],
        videoAnalysis: [
          'Visual Quality evaluation',
          'Narrative Flow analysis',
          'Engagement measurement'
        ]
      }
    };
  };

  const generateComparisonReport = (data: ReportData) => {
    return {
      title: 'AI Content Evaluation - A/B Comparison Report',
      generatedAt: new Date().toISOString(),
      comparisons: data.comparisons.map(comp => ({
        id: comp.id,
        type: comp.comparisonType,
        createdAt: comp.createdAt,
        results: comp.results
      })),
      insights: {
        aiVsHuman: data.comparisons.filter(c => c.comparisonType === 'ai_vs_human').length,
        aiVsAi: data.comparisons.filter(c => c.comparisonType === 'ai_vs_ai').length,
        trends: 'Analysis shows consistent patterns in AI content quality'
      }
    };
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    
    try {
      const reportData = generateReportData();
      let report;

      switch (selectedTemplate) {
        case 'executive':
          report = generateExecutiveSummary(reportData);
          break;
        case 'detailed':
          report = generateDetailedReport(reportData);
          break;
        case 'comparison':
          report = generateComparisonReport(reportData);
          break;
        default:
          report = generateExecutiveSummary(reportData);
      }

      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create downloadable content based on format
      let content: string;
      let mimeType: string;
      let filename: string;

      switch (selectedFormat) {
        case 'json':
          content = JSON.stringify(report, null, 2);
          mimeType = 'application/json';
          filename = `ai-content-report-${selectedTemplate}-${Date.now()}.json`;
          break;
        case 'csv':
          // Convert to CSV format
          content = convertToCSV(report);
          mimeType = 'text/csv';
          filename = `ai-content-report-${selectedTemplate}-${Date.now()}.csv`;
          break;
        default:
          // For PDF and Excel, we'll generate a formatted text version
          content = formatReportAsText(report);
          mimeType = 'text/plain';
          filename = `ai-content-report-${selectedTemplate}-${Date.now()}.txt`;
      }

      // Create download
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Report Generated",
        description: `${selectedTemplate.charAt(0).toUpperCase() + selectedTemplate.slice(1)} report exported as ${selectedFormat.toUpperCase()}`,
      });

    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const convertToCSV = (data: any): string => {
    // Simple CSV conversion for demonstration
    let csv = 'Type,Metric,Value\n';
    
    if (data.summary) {
      csv += `Summary,Total Content,${data.summary.totalContent}\n`;
      csv += `Summary,Average Quality,${data.summary.averageQuality}\n`;
      csv += `Summary,High Quality Rate,${data.summary.highQualityRate}%\n`;
    }
    
    if (data.evaluations) {
      data.evaluations.forEach((evaluation: any, index: number) => {
        csv += `Evaluation ${index + 1},Content Type,${evaluation.contentType}\n`;
        csv += `Evaluation ${index + 1},Overall Score,${evaluation.overallScore}\n`;
        csv += `Evaluation ${index + 1},Status,${evaluation.processingStatus}\n`;
      });
    }
    
    return csv;
  };

  const formatReportAsText = (data: any): string => {
    let text = `${data.title}\n`;
    text += `Generated: ${new Date(data.generatedAt).toLocaleString()}\n\n`;
    
    if (data.summary) {
      text += `EXECUTIVE SUMMARY\n`;
      text += `================\n`;
      text += `Total Content Processed: ${data.summary.totalContent}\n`;
      text += `Average Quality Score: ${data.summary.averageQuality}\n`;
      text += `High Quality Rate: ${data.summary.highQualityRate}%\n`;
      text += `Items in Processing Queue: ${data.summary.processingQueue}\n\n`;
    }
    
    if (data.evaluations) {
      text += `DETAILED EVALUATIONS\n`;
      text += `===================\n`;
      data.evaluations.forEach((evaluation: any, index: number) => {
        text += `${index + 1}. Content Type: ${evaluation.contentType}\n`;
        text += `   Overall Score: ${evaluation.overallScore}/5\n`;
        text += `   Status: ${evaluation.processingStatus}\n`;
        text += `   Created: ${new Date(evaluation.createdAt).toLocaleString()}\n\n`;
      });
    }
    
    return text;
  };

  // Mock recent reports data
  const recentReports = [
    {
      id: '1',
      name: 'Novel_Analysis_2024',
      type: 'detailed',
      format: 'pdf',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      icon: FileText
    },
    {
      id: '2',
      name: 'Music_Comparison',
      type: 'comparison',
      format: 'excel',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      icon: Scale
    },
    {
      id: '3',
      name: 'Monthly_Summary',
      type: 'executive',
      format: 'pdf',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      icon: ChartPie
    }
  ];

  const getRelativeTime = (date: Date): string => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
  };

  return (
    <div className="space-y-8" data-testid="export-reports">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Download className="mr-2" />
              Export Reports & Analysis
            </CardTitle>
            <Button 
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-generate-report"
            >
              <Download className="w-4 h-4 mr-2" />
              {isGenerating ? "Generating..." : "Generate Full Report"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Report Templates */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Report Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {reportTemplates.map((template) => {
                    const Icon = template.icon;
                    return (
                      <button
                        key={template.id}
                        onClick={() => setSelectedTemplate(template.id)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          selectedTemplate === template.id 
                            ? 'bg-accent border border-primary' 
                            : 'hover:bg-accent'
                        }`}
                        data-testid={`template-${template.id}`}
                      >
                        <div className="flex items-center">
                          <Icon className={`mr-3 w-5 h-5 ${template.color}`} />
                          <div>
                            <div className="font-medium">{template.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {template.description}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Export Formats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Export Formats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {exportFormats.map((format) => {
                    const Icon = format.icon;
                    return (
                      <button
                        key={format.id}
                        onClick={() => setSelectedFormat(format.id)}
                        className={`p-3 border rounded-lg transition-colors text-center ${
                          selectedFormat === format.id 
                            ? 'border-primary bg-accent' 
                            : 'border-border hover:bg-accent'
                        }`}
                        data-testid={`format-${format.id}`}
                      >
                        <Icon className={`mx-auto mb-2 w-6 h-6 ${format.color}`} />
                        <div className="text-sm font-medium">{format.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {format.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent Reports */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentReports.map((report) => {
                    const Icon = report.icon;
                    return (
                      <div 
                        key={report.id}
                        className="flex items-center justify-between p-2 bg-muted rounded-lg"
                        data-testid={`recent-report-${report.id}`}
                      >
                        <div className="flex items-center">
                          <Icon className="mr-2 w-4 h-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm font-medium">{report.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {getRelativeTime(report.createdAt)}
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          data-testid={`download-${report.id}`}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Report Preview */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base">Report Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold">
                      {reportTemplates.find(t => t.id === selectedTemplate)?.title}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Export format: {selectedFormat.toUpperCase()}
                    </p>
                  </div>
                  <Badge variant="outline">
                    Ready to Generate
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                    <span>Generated: {new Date().toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
                    <span>Processing time: ~2-3 seconds</span>
                  </div>
                </div>

                {selectedTemplate === 'executive' && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <h5 className="font-medium mb-2">Will Include:</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Overall quality metrics</li>
                      <li>• Content type breakdown</li>
                      <li>• Key performance indicators</li>
                      <li>• Strategic recommendations</li>
                    </ul>
                  </div>
                )}

                {selectedTemplate === 'detailed' && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <h5 className="font-medium mb-2">Will Include:</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Complete evaluation data</li>
                      <li>• Individual content scores</li>
                      <li>• Detailed methodology</li>
                      <li>• Metric-by-metric analysis</li>
                    </ul>
                  </div>
                )}

                {selectedTemplate === 'comparison' && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <h5 className="font-medium mb-2">Will Include:</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• A/B test results</li>
                      <li>• Comparative analysis</li>
                      <li>• Performance differences</li>
                      <li>• Improvement insights</li>
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
