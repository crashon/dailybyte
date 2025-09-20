import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Music, Image, Video, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UploadItem {
  id: string;
  file: File;
  contentType: string;
  status: 'uploading' | 'completed' | 'error';
  progress: number;
}

const contentTypeConfig = {
  text: {
    icon: FileText,
    title: 'Text Content',
    description: 'Upload novels, essays, poems, blog posts',
    supported: '.txt, .docx, .pdf',
    color: 'text-red-500',
    accept: '.txt,.docx,.pdf'
  },
  music: {
    icon: Music,
    title: 'Music Files',
    description: 'Upload AI-generated music tracks',
    supported: '.mp3, .wav, .flac',
    color: 'text-teal-600',
    accept: '.mp3,.wav,.flac'
  },
  image: {
    icon: Image,
    title: 'Images',
    description: 'Upload webm, paintings, landscapes',
    supported: '.jpg, .png, .webp, .svg',
    color: 'text-slate-700',
    accept: '.jpg,.jpeg,.png,.webp,.svg'
  },
  video: {
    icon: Video,
    title: 'Video Content',
    description: 'Upload movies, episodes, tutorials',
    supported: '.mp4, .webm, .avi',
    color: 'text-amber-500',
    accept: '.mp4,.webm,.avi'
  }
};

export default function UploadZone() {
  const [draggedOver, setDraggedOver] = useState<string | null>(null);
  const [uploadQueue, setUploadQueue] = useState<UploadItem[]>([]);
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async ({ file, contentType }: { file: File; contentType: string }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('contentType', contentType);
      
      const response = await apiRequest('POST', '/api/upload', formData);
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Upload Successful",
        description: `${variables.file.name} has been uploaded and is being processed.`,
      });
      
      // Update upload item status
      setUploadQueue(prev => prev.map(item => 
        item.file === variables.file 
          ? { ...item, status: 'completed', progress: 100 }
          : item
      ));
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/content'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
    onError: (error, variables) => {
      toast({
        title: "Upload Failed",
        description: `Failed to upload ${variables.file.name}. Please try again.`,
        variant: "destructive",
      });
      
      // Update upload item status
      setUploadQueue(prev => prev.map(item => 
        item.file === variables.file 
          ? { ...item, status: 'error', progress: 0 }
          : item
      ));
    },
  });

  const handleDragOver = (e: React.DragEvent, contentType: string) => {
    e.preventDefault();
    setDraggedOver(contentType);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOver(null);
  };

  const handleDrop = (e: React.DragEvent, contentType: string) => {
    e.preventDefault();
    setDraggedOver(null);
    
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => handleFileUpload(file, contentType));
  };

  const handleFileSelect = (contentType: string) => {
    const input = fileInputRefs.current[contentType];
    if (input) {
      input.click();
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>, contentType: string) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => handleFileUpload(file, contentType));
    
    // Reset input
    e.target.value = '';
  };

  const handleFileUpload = (file: File, contentType: string) => {
    const uploadId = `${Date.now()}-${Math.random()}`;
    
    // Add to upload queue
    const uploadItem: UploadItem = {
      id: uploadId,
      file,
      contentType,
      status: 'uploading',
      progress: 0,
    };
    
    setUploadQueue(prev => [...prev, uploadItem]);
    
    // Start upload
    uploadMutation.mutate({ file, contentType });
  };

  const removeUploadItem = (id: string) => {
    setUploadQueue(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-8" data-testid="upload-zone">
      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold mb-4" data-testid="upload-title">
            Content Upload System
          </h3>
          
          {/* Upload Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Object.entries(contentTypeConfig).map(([type, config]) => {
              const Icon = config.icon;
              const isDraggedOver = draggedOver === type;
              
              return (
                <div key={type}>
                  <input
                    ref={el => fileInputRefs.current[type] = el}
                    type="file"
                    accept={config.accept}
                    onChange={(e) => handleFileInputChange(e, type)}
                    className="hidden"
                    data-testid={`input-file-${type}`}
                  />
                  
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                      isDraggedOver 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:border-primary'
                    }`}
                    onDragOver={(e) => handleDragOver(e, type)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, type)}
                    onClick={() => handleFileSelect(type)}
                    data-testid={`upload-zone-${type}`}
                  >
                    <Icon className={`mx-auto mb-3 w-12 h-12 ${config.color}`} />
                    <h4 className="font-semibold mb-2">{config.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      {config.description}
                    </p>
                    <div className="text-xs text-muted-foreground">
                      Supported: {config.supported}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Upload Queue */}
          {uploadQueue.length > 0 && (
            <div className="bg-muted rounded-lg p-4">
              <h4 className="font-semibold mb-3" data-testid="upload-queue-title">
                Upload Queue ({uploadQueue.length})
              </h4>
              
              <div className="space-y-2">
                {uploadQueue.map((item) => {
                  const config = contentTypeConfig[item.contentType as keyof typeof contentTypeConfig];
                  const Icon = config.icon;
                  
                  return (
                    <div 
                      key={item.id} 
                      className="flex items-center justify-between p-3 bg-card rounded-lg"
                      data-testid={`upload-item-${item.id}`}
                    >
                      <div className="flex items-center flex-1">
                        <Icon className={`mr-3 w-5 h-5 ${config.color}`} />
                        <div className="flex-1">
                          <div className="font-medium text-sm" data-testid={`upload-filename-${item.id}`}>
                            {item.file.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {config.title} • {(item.file.size / 1024 / 1024).toFixed(1)} MB
                          </div>
                          
                          {/* Progress bar */}
                          {item.status === 'uploading' && (
                            <div className="w-full bg-muted rounded-full h-1 mt-1">
                              <div 
                                className="bg-primary h-1 rounded-full transition-all duration-300" 
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs rounded ${
                          item.status === 'uploading' ? 'bg-blue-100 text-blue-800' :
                          item.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`} data-testid={`upload-status-${item.id}`}>
                          {item.status === 'uploading' ? 'Processing' :
                           item.status === 'completed' ? 'Completed' : 'Error'}
                        </span>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeUploadItem(item.id)}
                          data-testid={`button-remove-${item.id}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
