import { type ContentUpload, type InsertContentUpload, type Evaluation, type InsertEvaluation, type Comparison, type InsertComparison } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Content uploads
  createContentUpload(upload: InsertContentUpload): Promise<ContentUpload>;
  getContentUpload(id: string): Promise<ContentUpload | undefined>;
  getAllContentUploads(): Promise<ContentUpload[]>;
  getContentUploadsByType(contentType: string): Promise<ContentUpload[]>;
  
  // Evaluations
  createEvaluation(evaluation: InsertEvaluation): Promise<Evaluation>;
  getEvaluation(id: string): Promise<Evaluation | undefined>;
  getEvaluationByContentId(contentId: string): Promise<Evaluation | undefined>;
  getAllEvaluations(): Promise<Evaluation[]>;
  updateEvaluationStatus(id: string, status: string, completedAt?: Date): Promise<void>;
  updateEvaluationResults(id: string, overallScore: number, metrics: any, recommendations?: any): Promise<void>;
  
  // Comparisons
  createComparison(comparison: InsertComparison): Promise<Comparison>;
  getComparison(id: string): Promise<Comparison | undefined>;
  getAllComparisons(): Promise<Comparison[]>;
  
  // Statistics
  getEvaluationStats(): Promise<{
    totalProcessed: number;
    averageScore: number;
    highQualityRate: number;
    processingCount: number;
  }>;
}

export class MemStorage implements IStorage {
  private uploads: Map<string, ContentUpload> = new Map();
  private evaluations: Map<string, Evaluation> = new Map();
  private comparisons: Map<string, Comparison> = new Map();

  async createContentUpload(insertUpload: InsertContentUpload): Promise<ContentUpload> {
    const id = randomUUID();
    const upload: ContentUpload = {
      ...insertUpload,
      id,
      uploadedAt: new Date(),
    };
    this.uploads.set(id, upload);
    return upload;
  }

  async getContentUpload(id: string): Promise<ContentUpload | undefined> {
    return this.uploads.get(id);
  }

  async getAllContentUploads(): Promise<ContentUpload[]> {
    return Array.from(this.uploads.values()).sort((a, b) => 
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async getContentUploadsByType(contentType: string): Promise<ContentUpload[]> {
    return Array.from(this.uploads.values())
      .filter(upload => upload.contentType === contentType)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  }

  async createEvaluation(insertEvaluation: InsertEvaluation): Promise<Evaluation> {
    const id = randomUUID();
    const evaluation: Evaluation = {
      ...insertEvaluation,
      id,
      createdAt: new Date(),
      completedAt: null,
      recommendations: null,
    };
    this.evaluations.set(id, evaluation);
    return evaluation;
  }

  async getEvaluation(id: string): Promise<Evaluation | undefined> {
    return this.evaluations.get(id);
  }

  async getEvaluationByContentId(contentId: string): Promise<Evaluation | undefined> {
    return Array.from(this.evaluations.values()).find(evaluation => evaluation.contentId === contentId);
  }

  async getAllEvaluations(): Promise<Evaluation[]> {
    return Array.from(this.evaluations.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updateEvaluationStatus(id: string, status: string, completedAt?: Date): Promise<void> {
    const evaluation = this.evaluations.get(id);
    if (evaluation) {
      evaluation.processingStatus = status;
      if (completedAt) {
        evaluation.completedAt = completedAt;
      }
      this.evaluations.set(id, evaluation);
    }
  }

  async updateEvaluationResults(id: string, overallScore: number, metrics: any, recommendations?: any): Promise<void> {
    const evaluation = this.evaluations.get(id);
    if (evaluation) {
      evaluation.overallScore = overallScore;
      evaluation.metrics = metrics;
      if (recommendations) {
        evaluation.recommendations = recommendations;
      }
      this.evaluations.set(id, evaluation);
    }
  }

  async createComparison(insertComparison: InsertComparison): Promise<Comparison> {
    const id = randomUUID();
    const comparison: Comparison = {
      ...insertComparison,
      id,
      createdAt: new Date(),
    };
    this.comparisons.set(id, comparison);
    return comparison;
  }

  async getComparison(id: string): Promise<Comparison | undefined> {
    return this.comparisons.get(id);
  }

  async getAllComparisons(): Promise<Comparison[]> {
    return Array.from(this.comparisons.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getEvaluationStats(): Promise<{
    totalProcessed: number;
    averageScore: number;
    highQualityRate: number;
    processingCount: number;
  }> {
    const allEvaluations = Array.from(this.evaluations.values());
    const completedEvaluations = allEvaluations.filter(evaluation => evaluation.processingStatus === 'completed');
    const processingEvaluations = allEvaluations.filter(evaluation => evaluation.processingStatus === 'processing');
    
    const totalProcessed = completedEvaluations.length;
    const averageScore = totalProcessed > 0 ? 
      completedEvaluations.reduce((sum, evaluation) => sum + evaluation.overallScore, 0) / totalProcessed : 0;
    const highQualityCount = completedEvaluations.filter(evaluation => evaluation.overallScore >= 4.0).length;
    const highQualityRate = totalProcessed > 0 ? (highQualityCount / totalProcessed) * 100 : 0;
    
    return {
      totalProcessed,
      averageScore: Math.round(averageScore * 10) / 10,
      highQualityRate: Math.round(highQualityRate),
      processingCount: processingEvaluations.length,
    };
  }
}

export const storage = new MemStorage();
