import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Brain, ChartPie, Upload, ChartLine, Scale, FolderOutput } from "lucide-react";
import UploadZone from "@/components/upload-zone";
import EvaluationDashboard from "@/components/evaluation-dashboard";
import ContentAnalysis from "@/components/content-analysis";
import ABTesting from "@/components/ab-testing";
import ExportReports from "@/components/export-reports";

type ActiveTab = 'upload' | 'evaluation' | 'analysis' | 'comparison' | 'reports';
type ContentFilter = 'all' | 'text' | 'music' | 'image' | 'video';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('upload');
  const [contentFilter, setContentFilter] = useState<ContentFilter>('all');

  const { data: stats } = useQuery({
    queryKey: ['/api/stats'],
  });

  const sidebarItems = [
    { id: 'upload' as const, icon: Upload, label: 'Upload Content', active: true },
    { id: 'evaluation' as const, icon: ChartPie, label: 'Dashboard' },
    { id: 'analysis' as const, icon: ChartLine, label: 'Evaluation' },
    { id: 'comparison' as const, icon: Scale, label: 'A/B Testing' },
    { id: 'reports' as const, icon: FolderOutput, label: 'Reports' },
  ];

  const contentTypes = [
    { id: 'text', label: 'Text Analysis', color: 'text-red-500' },
    { id: 'music', label: 'Music Assessment', color: 'text-teal-600' },
    { id: 'image', label: 'Image Evaluation', color: 'text-slate-700' },
    { id: 'video', label: 'Video Analysis', color: 'text-amber-500' },
  ];

  const renderMainContent = () => {
    switch (activeTab) {
      case 'upload':
        return <UploadZone />;
      case 'evaluation':
        return <EvaluationDashboard contentFilter={contentFilter} />;
      case 'analysis':
        return <ContentAnalysis contentFilter={contentFilter} />;
      case 'comparison':
        return <ABTesting />;
      case 'reports':
        return <ExportReports />;
      default:
        return <UploadZone />;
    }
  };

  return (
    <div className="flex h-screen bg-background" data-testid="dashboard-layout">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border" data-testid="sidebar">
        <div className="p-6 border-b border-border">
          <h1 className="text-2xl font-bold text-primary flex items-center" data-testid="app-title">
            <Brain className="mr-2" />
            AI Content Evaluator
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Professional Assessment Platform</p>
        </div>
        
        <nav className="p-4">
          <div className="space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center w-full p-3 rounded-lg transition-colors ${
                    activeTab === item.id 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-accent text-muted-foreground hover:text-foreground'
                  }`}
                  data-testid={`nav-${item.id}`}
                >
                  <Icon className="mr-3 w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
          
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Content Types
            </h3>
            <div className="space-y-1">
              {contentTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setContentFilter(type.id as ContentFilter)}
                  className={`flex items-center w-full p-2 rounded-lg hover:bg-accent text-sm transition-colors ${
                    contentFilter === type.id ? 'bg-accent' : ''
                  }`}
                  data-testid={`filter-${type.id}`}
                >
                  <div className={`w-3 h-3 rounded mr-2 ${type.color.replace('text-', 'bg-')}`}></div>
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border p-6" data-testid="header">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold" data-testid="page-title">
                AI Content Evaluation Dashboard
              </h2>
              <p className="text-muted-foreground">
                Professional assessment based on 30 years of expertise
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-secondary px-3 py-2 rounded-lg" data-testid="stats-summary">
                <span className="text-sm text-secondary-foreground">
                  Active Projects: <strong>{stats?.totalProcessed || 0}</strong>
                </span>
              </div>
              <button 
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                onClick={() => setActiveTab('upload')}
                data-testid="button-new-evaluation"
              >
                <Upload className="w-4 h-4 mr-2 inline" />
                New Evaluation
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6" data-testid="main-content">
          {renderMainContent()}
        </main>
      </div>
    </div>
  );
}
