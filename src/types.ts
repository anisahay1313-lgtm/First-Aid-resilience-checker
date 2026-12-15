/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ConfidenceRating = 1 | 2 | 3 | 4 | 5;

export type ReviewStatus =
  | 'Draft'
  | 'Awaiting clinical review'
  | 'Approved'
  | 'Needs updating';

export type AssessmentPart = 1 | 2 | 3;

export type FirstAidSkillId =
  | 'stroke'
  | 'burns'
  | 'unresponsive_not_breathing'
  | 'bleeding_heavily'
  | 'choking'
  | 'heart_attack'
  | 'bystander_effect'
  | 'head_injury'
  | 'broken_bone'
  | 'asthma_attack';

export interface UserProfile {
  contextSetting: string;
  initialConfidence: ConfidenceRating | null;
  initialConcerns: string[];
}

export interface ScenarioOption {
  id: string;
  label: string;
}

export interface SourceRegisterEntry {
  id: string;
  title: string;
  sourceLocation: string;
  relevantSection: string;
  dateAccessedOrPublished: string;
  reviewStatus: ReviewStatus;
}

export interface LinkedLearningResource {
  id: string;
  title: string;
  description: string;
  url: string;
  actionLabel: string;
  tag: string;
  skillTopics: FirstAidSkillId[];
  relatedBarriers?: string[];
  sourceRegisterId: string;
}

export interface ScenarioQuestionItem {
  id: string;
  part: AssessmentPart;
  skillId: FirstAidSkillId;
  skillDisplayLabel: string; // Shown ONLY in Feedback and Results — never before user responds
  settingLabel: string; // Realistic everyday setting (e.g., "Local café")
  scenarioTitle: string; // Neutral title without naming medical condition
  situation: string;
  recognitionPrompt: string;
  recognitionOptions: ScenarioOption[];
  correctRecognitionOptionId: string;
  responsePrompt: string;
  responseOptions: ScenarioOption[];
  correctResponseOptionId: string;
  everydayItemsTip: string;
  feedbackSummary: string;
  whenToCall999: string;
  summaryBreakdown?: {
    situationBullets: string[];
    keyAction: string;
    everydaySteps: string[];
  };
  practiceVideo?: {
    title: string;
    description: string;
    url: string;
  };
  barrierPrompt: string;
  barrierOptions: string[];
  bystanderReflectionPrompt?: string;
  bystanderReflectionOptions?: string[];
  // Clinical governance metadata
  approvedSourceTitle: string;
  sourceSection: string;
  sourceDate: string;
  sourceRegisterId: string;
  reviewStatus: ReviewStatus;
  linkedResourceIds: string[];
}

export interface GovernancePlaceholderItem {
  id: string;
  skillDisplayLabel: string;
  scenarioStatusNote: string;
  requiredActionNote: string;
  reviewStatus: Exclude<ReviewStatus, 'Approved'>;
  sourceRegisterNote: string;
}

export interface ScenarioResponse {
  recognitionOptionId?: string;
  responseOptionId?: string;
  confidence?: ConfidenceRating;
  selectedBarriers?: string[];
  bystanderReflection?: string;
}

export type ResponsesMap = Record<string, ScenarioResponse>;

export interface BarrierSolutionMapping {
  barrierLabel: string;
  brcGuidanceSolution: string;
  sourceCitation: string;
}

export interface SkillKnowledgeResult {
  scenarioId: string;
  skillId: FirstAidSkillId;
  skillLabel: string;
  settingLabel: string;
  recognitionAligned: boolean;
  responseAligned: boolean;
  answeredBoth: boolean;
  confidence?: ConfidenceRating;
  selectedBarriers?: string[];
  feedbackSummary: string;
  keySignsSummary: string;
  keyActionSummary: string;
  whenToCall999: string;
  everydayItemsTip: string;
  practiceVideo?: {
    title: string;
    description: string;
    url: string;
  };
  approvedSourceTitle: string;
  sourceSection: string;
}

export interface ConfidenceSummary {
  initialConfidence: ConfidenceRating | null;
  averageScenarioConfidence: number | null;
  endConfidence: ConfidenceRating | null;
  answeredConfidenceCount: number;
  lowConfidenceSkills: SkillKnowledgeResult[];
  highConfidenceSkills: SkillKnowledgeResult[];
}

export interface BarriersSummary {
  identifiedBarriers: { barrier: string; count: number; guidance: BarrierSolutionMapping }[];
  bystanderInfluenceResponse?: string;
  bystanderKeyTakeaway: string;
}

export interface CheckerReport {
  totalScenarios: number;
  completedScenarios: number;
  alignedCount: number; // Count of knowledge checks (out of totalKnowledgeChecks) aligned with BRC guidance
  totalKnowledgeChecks: number; // 2 per scenario (recognition + response)
  recognitionAlignedCount: number;
  responseAlignedCount: number;
  skillResults: SkillKnowledgeResult[];
  strengths: SkillKnowledgeResult[];
  learningAreas: SkillKnowledgeResult[];
  confidence: ConfidenceSummary;
  barriers: BarriersSummary;
  recommendedResources: LinkedLearningResource[];
  calculationExplanation: string;
}

export interface SavedAttemptSummary {
  completedAt: string;
  initialConfidence: ConfidenceRating | null;
  averageScenarioConfidence: number | null;
  endConfidence: ConfidenceRating | null;
  alignedCount: number;
  totalKnowledgeChecks: number;
}

export interface AiSummaryResult {
  headline: string;
  overallReflection: string;
  keyNextFocus: string[];
  steppingInTip: string;
  contextAction: string;
}
