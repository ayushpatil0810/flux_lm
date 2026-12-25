export interface SourceMetadata {
  storageKey?: string;
  bucket?: string;
  originalFilename?: string;
  totalPages?: number;
  importedFrom?: string;
  description?: string;
  pages?: string[];
  processingError?: string;
  chunkCount?: number;
  indexedAt?: string;
  [key: string]: unknown;
}

export interface SourceChunkMetadata {
  page?: number;
  sourceId?: string;
  [key: string]: unknown;
}

export interface CitationMetadata {
  label?: string;
  url?: string;
  sourceId: string;
  sourceTitle: string;
  sourceType: string;
  chunkId: string;
  chunkIndex: number;
  page?: number;
  excerpt?: string;
  timestamp?: string;
  score?: number;
  [key: string]: unknown;
}

export interface LearningArtifactMetadata {
  generatedAt?: string;
  processingError?: string;
  topic?: string;
  [key: string]: unknown;
}

export interface LearningArtifactContent {
  markdown?: string;
  sections?: Array<{ title: string; content: string }>;
  items?: string[];
  cards?: Array<{ front: string; back: string }>;
  questions?: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation?: string;
  }>;
  nodes?: Array<{ id: string; label: string }>;
  edges?: Array<{ id?: string; source: string; target: string }>;
  // Legacy fallback fields read by artifact-viewers.tsx
  text?: string;
  summary?: string;
  takeaways?: string[];
  flashcards?: Array<{ question: string; answer: string }>;
  quiz?: Array<{ question: string; options: string[]; answerIndex: number }>;
  [key: string]: unknown;
}
