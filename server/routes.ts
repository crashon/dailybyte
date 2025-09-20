import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiAnalysisService } from "./services/ai-analysis";
import { insertContentUploadSchema, insertEvaluationSchema, ContentType } from "@shared/schema";
import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage_multer = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage_multer,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowedTypes = {
      text: ['.txt', '.docx', '.pdf'],
      music: ['.mp3', '.wav', '.flac'],
      image: ['.jpg', '.jpeg', '.png', '.webp', '.svg'],
      video: ['.mp4', '.webm', '.avi']
    };
    
    const ext = path.extname(file.originalname).toLowerCase();
    const contentType = req.body.contentType || 'text';
    
    if (allowedTypes[contentType as keyof typeof allowedTypes]?.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${ext} not supported for ${contentType} content`));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload content
  app.post("/api/upload", upload.single('file'), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { contentType } = req.body;
      
      if (!ContentType.safeParse(contentType).success) {
        return res.status(400).json({ message: "Invalid content type" });
      }

      const uploadData = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        contentType,
        mimeType: req.file.mimetype,
        size: req.file.size,
        filePath: req.file.path,
      };

      const contentUpload = await storage.createContentUpload(uploadData);
      
      // Create initial evaluation record
      const evaluation = await storage.createEvaluation({
        contentId: contentUpload.id,
        contentType,
        overallScore: 0,
        metrics: {},
        processingStatus: 'pending',
      });

      // Start processing in background
      processContentAsync(contentUpload.id, contentUpload.filePath, contentType);

      res.json({ 
        contentUpload, 
        evaluation,
        message: "File uploaded successfully, processing started" 
      });

    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: "Upload failed" });
    }
  });

  // Get all content uploads
  app.get("/api/content", async (req, res) => {
    try {
      const { type } = req.query;
      
      let uploads;
      if (type && typeof type === 'string') {
        uploads = await storage.getContentUploadsByType(type);
      } else {
        uploads = await storage.getAllContentUploads();
      }
      
      res.json(uploads);
    } catch (error) {
      console.error('Error fetching content:', error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  // Get specific content upload
  app.get("/api/content/:id", async (req, res) => {
    try {
      const content = await storage.getContentUpload(req.params.id);
      if (!content) {
        return res.status(404).json({ message: "Content not found" });
      }
      res.json(content);
    } catch (error) {
      console.error('Error fetching content:', error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  // Get evaluation for content
  app.get("/api/evaluation/:contentId", async (req, res) => {
    try {
      const evaluation = await storage.getEvaluationByContentId(req.params.contentId);
      if (!evaluation) {
        return res.status(404).json({ message: "Evaluation not found" });
      }
      res.json(evaluation);
    } catch (error) {
      console.error('Error fetching evaluation:', error);
      res.status(500).json({ message: "Failed to fetch evaluation" });
    }
  });

  // Get all evaluations
  app.get("/api/evaluations", async (req, res) => {
    try {
      const evaluations = await storage.getAllEvaluations();
      res.json(evaluations);
    } catch (error) {
      console.error('Error fetching evaluations:', error);
      res.status(500).json({ message: "Failed to fetch evaluations" });
    }
  });

  // Get evaluation statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getEvaluationStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Create A/B comparison
  app.post("/api/comparison", async (req, res) => {
    try {
      const { contentAId, contentBId, comparisonType } = req.body;
      
      const comparison = await storage.createComparison({
        contentAId,
        contentBId,
        comparisonType,
        results: {}, // Will be populated when comparison is complete
      });
      
      res.json(comparison);
    } catch (error) {
      console.error('Error creating comparison:', error);
      res.status(500).json({ message: "Failed to create comparison" });
    }
  });

  // Get all comparisons
  app.get("/api/comparisons", async (req, res) => {
    try {
      const comparisons = await storage.getAllComparisons();
      res.json(comparisons);
    } catch (error) {
      console.error('Error fetching comparisons:', error);
      res.status(500).json({ message: "Failed to fetch comparisons" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Background processing function
async function processContentAsync(contentId: string, filePath: string, contentType: string) {
  try {
    await storage.updateEvaluationStatus(contentId, 'processing');
    
    let result: any;
    let overallScore: number;
    
    switch (contentType) {
      case 'text':
        const textContent = fs.readFileSync(filePath, 'utf-8');
        result = await aiAnalysisService.analyzeTextContent(filePath, textContent);
        overallScore = result.overallScore;
        break;
        
      case 'music':
        result = await aiAnalysisService.analyzeMusicContent(filePath);
        overallScore = result.overallScore;
        break;
        
      case 'image':
        result = await aiAnalysisService.analyzeImageContent(filePath);
        overallScore = result.overallScore;
        break;
        
      case 'video':
        result = await aiAnalysisService.analyzeVideoContent(filePath);
        overallScore = result.overallScore;
        break;
        
      default:
        throw new Error(`Unsupported content type: ${contentType}`);
    }
    
    await storage.updateEvaluationResults(
      contentId, 
      overallScore, 
      result, 
      result.recommendations
    );
    
    await storage.updateEvaluationStatus(contentId, 'completed', new Date());
    
    console.log(`Content analysis completed for ${contentId}: ${overallScore}/5`);
    
  } catch (error) {
    console.error(`Error processing content ${contentId}:`, error);
    await storage.updateEvaluationStatus(contentId, 'failed');
  }
}
