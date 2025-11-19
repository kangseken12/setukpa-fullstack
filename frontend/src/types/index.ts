// User types
export type UserRole = 'siswa' | 'admin' | 'superadmin' | 'pembimbing' | 'penguji';

export interface User {
  id: string;
  nosis?: string;
  name: string;
  email: string;
  role: UserRole;
  angkatanId?: string;
  pembimbingId?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  pembimbing?: User;
  angkatan?: Angkatan;
}

// Angkatan
export interface Angkatan {
  id: string;
  name: string;
  year: number;
  startDate: string;
  endDate?: string;
  status: 'active' | 'completed' | 'archived';
  totalSiswa: number;
}

// Template types
export interface PageSettings {
  paperSize: 'A4' | 'Letter';
  orientation: 'portrait' | 'landscape';
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  font: {
    family: string;
    size: number;
    lineHeight: number;
  };
  paragraph: {
    indent: number;
    spacing: number;
  };
}

export interface PageNumbering {
  type: 'none' | 'arabic' | 'roman';
  position: 'none' | 'top-center' | 'bottom-center';
  startNumber?: number;
}

export interface PaperStructure {
  id: string;
  title: string;
  minWords: number;
  wordCount: number;
  subsections: PaperStructure[];
}

export type TemplatePageType = 
  | 'TITLE' 
  | 'STATEMENT' 
  | 'APPROVAL' 
  | 'FOREWORD' 
  | 'TOC' 
  | 'LIST_OF_TABLES'
  | 'LIST_OF_FIGURES'
  | 'CONTENT' 
  | 'REFERENCES' 
  | 'APPENDIX';

export interface TemplatePage {
  id: string;
  type: TemplatePageType;
  name: string;
  order: number;
  content?: string;
  structure?: PaperStructure[];
  numbering: PageNumbering;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  angkatanId?: string;
  settings: PageSettings;
  pages: TemplatePage[];
  isActive: boolean;
  createdAt: string;
  creator?: User;
  angkatan?: Angkatan;
}

// Assignment types
export interface ChapterSchedule {
  chapterId: string;
  chapterTitle: string;
  isOpen: boolean;
  openDate?: string;
  closeDate?: string;
}

export type AssignmentStatus = 'draft' | 'scheduled' | 'active' | 'closed' | 'archived';

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  description?: string;
  templateId: string;
  angkatanId: string;
  createdBy: string;
  deadline: string;
  timerDuration: number;
  chapterSchedules: ChapterSchedule[];
  status: AssignmentStatus;
  totalWords: number;
  createdAt: string;
  template?: Template;
  angkatan?: Angkatan;
  creator?: User;
  paper?: Paper;
}

// Paper types
export type PaperStatus = 
  | 'draft' 
  | 'in_progress' 
  | 'submitted' 
  | 'under_review' 
  | 'revision_needed' 
  | 'approved' 
  | 'graded';

export interface ViolationLog {
  type: string;
  details?: string;
  timestamp: string;
}

export interface Paper {
  id: string;
  assignmentId: string;
  siswaId: string;
  content?: string;
  sections?: any[];
  wordCount: number;
  pageCount: number;
  timeSpent: number;
  violationCount: number;
  violationLogs: ViolationLog[];
  status: PaperStatus;
  submittedAt?: string;
  lastSavedAt?: string;
  createdAt: string;
  assignment?: Assignment;
  siswa?: User;
  comments?: Comment[];
  grades?: Grade[];
}

// Comment types
export type CommentType = 'comment' | 'revision' | 'approval' | 'rejection';

export interface Comment {
  id: string;
  paperId: string;
  authorId: string;
  sectionId?: string;
  text: string;
  type: CommentType;
  isResolved: boolean;
  createdAt: string;
  author?: User;
}

// Grade types
export interface RubricScores {
  content: number;
  structure: number;
  language: number;
  format: number;
}

export interface Grade {
  id: string;
  paperId: string;
  pengujiId: string;
  rubricScores: RubricScores;
  maxScores: RubricScores;
  totalScore: number;
  feedback?: string;
  gradedAt?: string;
  createdAt: string;
  penguji?: User;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// Dashboard stats
export interface DashboardStats {
  totalSiswa: number;
  totalPembimbing: number;
  totalPenguji: number;
  totalAssignments: number;
  activeAssignments: number;
  totalTemplates: number;
  papersByStatus: Record<PaperStatus, number>;
}
