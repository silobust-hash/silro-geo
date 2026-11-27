import type { AiInsightResult } from './gemini-advisor';

export type Grade = 'A' | 'B' | 'C' | 'D' | 'F';

export type SuggestedPersona = 'hospital' | 'construction' | 'sme';

export type PriorityLevel = 'P0' | 'P1' | 'P2';

export type CrawlerStatus = 'allowed' | 'blocked' | 'no-robots';

export interface MetaAnalysis {
  title: string | null;
  titleLength: number;
  description: string | null;
  descriptionLength: number;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  canonical: string | null;
  htmlLang: string | null;
  metaRobots: string | null;
  hasViewport: boolean;
  hasCharset: boolean;
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

export interface SchemaItem {
  type: string;
  properties: string[];
}

export interface SchemaAnalysis {
  schemas: SchemaItem[];
  totalCount: number;
  parseErrorCount: number;
  hasOrganization: boolean;
  hasLocalBusiness: boolean;
  hasFAQPage: boolean;
  hasArticle: boolean;
  hasBreadcrumb: boolean;
  hasPerson: boolean;
  hasWebSite: boolean;
  sameAsUrls: string[];
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

export interface CrawlerCheck {
  bot: string;
  engine: string;
  role: string;
  status: CrawlerStatus;
  matchedRule: string | null;
}

export interface AiReadinessAnalysis {
  robotsFound: boolean;
  robotsUrl: string;
  crawlers: CrawlerCheck[];
  allowedBotCount: number;
  blockedBotCount: number;
  llmsTxtFound: boolean;
  llmsTxtUrl: string;
  llmsTxtBytes: number;
  llmsTxtLinkCount: number;
  ssrReadable: boolean;
  visibleTextLength: number;
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

export interface SemanticAnalysis {
  h1Count: number;
  h1Text: string[];
  h2Count: number;
  h3Count: number;
  h2Samples: string[];
  hasHeader: boolean;
  hasNav: boolean;
  hasMain: boolean;
  hasFooter: boolean;
  hasArticleTag: boolean;
  imgCount: number;
  imgWithAlt: number;
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

export interface SecurityHeadersCheck {
  hsts: boolean;
  csp: boolean;
  xContentTypeOptions: boolean;
  xFrameProtection: boolean;
  referrerPolicy: boolean;
}

export interface EeatSignals {
  hasPhone: boolean;
  detectedPhones: string[];
  hasEmail: boolean;
  detectedEmails: string[];
  hasAddress: boolean;
  hasPrivacyOrTerms: boolean;
  socialLinkCount: number;
  hasAuthorOrDate: boolean;
}

export interface SecurityAnalysis {
  isHttps: boolean;
  httpStatus: number;
  finalUrl: string;
  redirected: boolean;
  responseTimeMs: number;
  headers: SecurityHeadersCheck;
  eeat: EeatSignals;
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

export interface ContentAnalysis {
  wordCount: number;
  questionHeadingCount: number;
  hasStructuredContent: boolean;
  hasFAQSection: boolean;
  hasTables: boolean;
  hasLists: boolean;
  internalLinks: number;
  externalLinks: number;
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

export interface IndexingAnalysis {
  estimatedPages: number;
  isNoindex: boolean;
  xRobotsTag: string | null;
  sitemapFound: boolean;
  sitemapUrl: string | null;
  sitemapUrlCount: number;
  sitemapHasLastmod: boolean;
  canonicalMatchesFinal: boolean | null;
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

export interface PrioritizedAction {
  priority: PriorityLevel;
  category: string;
  title: string;
  impact: string;
  howTo: string;
  difficulty: '쉬움' | '보통' | '개발 필요';
}

export interface IndustryComplianceAlert {
  industry: SuggestedPersona;
  label: string;
  flaggedTerms: string[];
  guidance: string[];
}

export interface ScoreBreakdown {
  meta: number;
  schema: number;
  aiReadiness: number;
  semantic: number;
  security: number;
  content: number;
  indexing: number;
}

export interface DiagnosisResult {
  id?: string;
  url: string;
  finalUrl: string;
  domain: string;
  displayDomain: string;
  analyzedAt: string;
  responseTimeMs: number;
  totalScore: number;
  grade: Grade;
  scoreBreakdown: ScoreBreakdown;
  meta: MetaAnalysis;
  schema: SchemaAnalysis;
  aiReadiness: AiReadinessAnalysis;
  semantic: SemanticAnalysis;
  security: SecurityAnalysis;
  content: ContentAnalysis;
  indexing: IndexingAnalysis;
  topIssues: string[];
  topRecommendations: string[];
  prioritizedActions: PrioritizedAction[];
  suggestedPersona?: SuggestedPersona | null;
  selectedPersona?: SuggestedPersona | null;
  industryAlert?: IndustryComplianceAlert | null;
  aiInsight?: AiInsightResult | null;
}
