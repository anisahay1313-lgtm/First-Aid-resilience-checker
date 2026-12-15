/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AssessmentThemeKey = 'recognise' | 'action' | 'confidence' | 'barriers';

export interface AssessmentThemeConfig {
  key: AssessmentThemeKey;
  stepNumber: number;
  title: string;
  shortLabel: string;
  guidingQuestion: string;
  description: string;
  // Subtle, WCAG AA-compliant colour tokens (never colouring full sections)
  accentText: string;
  tintText: string;
  headerText: string;
  tintBg: string;
  borderClass: string;
  activeBorderClass: string;
  solidBgClass: string;
  ringClass: string;
}

export const ASSESSMENT_THEMES: Record<AssessmentThemeKey, AssessmentThemeConfig> = {
  confidence: {
    key: 'confidence',
    stepNumber: 1,
    title: 'Confidence to act',
    shortLabel: 'Confidence',
    guidingQuestion: 'How confident would I feel stepping in?',
    description: 'How sure you feel stepping forward, tracked separately',
    accentText: 'text-[#287286]',
    tintText: 'text-[#287286]',
    headerText: 'text-[#1d1a1c]',
    tintBg: 'bg-[#f1f7f8]',
    borderClass: 'border-[#d4e2e5]',
    activeBorderClass: 'border-[#287286]',
    solidBgClass: 'bg-[#287286]',
    ringClass: 'focus-visible:ring-[#287286]'
  },
  recognise: {
    key: 'recognise',
    stepNumber: 3,
    title: 'Recognising an emergency',
    shortLabel: 'Recognise',
    guidingQuestion: 'Can I identify when someone needs help?',
    description: 'Spotting warning signs that someone may need help',
    accentText: 'text-[#046b2e]',
    tintText: 'text-[#046b2e]',
    headerText: 'text-[#1d1a1c]',
    tintBg: 'bg-[#eef6f0]',
    borderClass: 'border-[#bfd9c5]',
    activeBorderClass: 'border-[#046b2e]',
    solidBgClass: 'bg-[#046b2e]',
    ringClass: 'focus-visible:ring-[#046b2e]'
  },
  action: {
    key: 'action',
    stepNumber: 4,
    title: 'Knowing what to do',
    shortLabel: 'What to do',
    guidingQuestion: 'Do I understand how to respond?',
    description: 'Simple Everyday First Aid steps and when to call 999',
    accentText: 'text-[#d0011b]',
    tintText: 'text-[#d0011b]',
    headerText: 'text-[#1d1a1c]',
    tintBg: 'bg-[#fff6f6]',
    borderClass: 'border-[#f2bec3]',
    activeBorderClass: 'border-[#d0011b]',
    solidBgClass: 'bg-[#d0011b]',
    ringClass: 'focus-visible:ring-[#d0011b]'
  },
  barriers: {
    key: 'barriers',
    stepNumber: 2,
    title: 'Barriers to helping',
    shortLabel: 'Barriers',
    guidingQuestion: 'What might stop me from acting, including the bystander effect?',
    description: 'Noticing what might make you hesitate around others',
    accentText: 'text-[#1d1a1c]',
    tintText: 'text-[#1d1a1c]',
    headerText: 'text-[#1d1a1c]',
    tintBg: 'bg-[#fef9e7]',
    borderClass: 'border-[#f0d075]',
    activeBorderClass: 'border-[#c97b00]',
    solidBgClass: 'bg-[#a66500]',
    ringClass: 'focus-visible:ring-[#c97b00]'
  }
};

export const ASSESSMENT_THEME_ORDER: AssessmentThemeKey[] = [
  'confidence',
  'barriers',
  'recognise',
  'action'
];
