/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleDashed,
  Clock,
  Eye,
  FileCheck2,
  HandHeart,
  Heart,
  Lightbulb,
  MapPin,
  PhoneCall,
  RotateCcw,
  Sparkles,
  Users
} from 'lucide-react';
import { GuidanceCallout } from './GuidanceCallout';
import {
  ConfidenceRating,
  ResponsesMap,
  ScenarioQuestionItem,
  ScenarioResponse
} from '../types';
import {
  BARRIER_SOLUTIONS,
  CONFIDENCE_PHRASES,
  CONFIDENCE_SCALE,
  CONTEXT_SETTINGS,
  CONTEXT_TAILORING
} from '../data';
import {
  ASSESSMENT_THEMES,
  ASSESSMENT_THEME_ORDER,
  AssessmentThemeKey
} from '../theme';

interface ScenarioSectionProps {
  scenarioIndex: number;
  scenarios: ScenarioQuestionItem[];
  responses: ResponsesMap;
  contextSetting: string;
  onUpdateResponse: (scenarioId: string, patch: Partial<ScenarioResponse>) => void;
  onSelectScenario: (index: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
}

type ScenarioViewMode = AssessmentThemeKey | 'summary';

const ThemeIcon: React.FC<{ themeKey: AssessmentThemeKey; className?: string }> = ({
  themeKey,
  className = 'w-4 h-4'
}) => {
  switch (themeKey) {
    case 'recognise':
      return <Eye className={className} />;
    case 'action':
      return <HandHeart className={className} />;
    case 'confidence':
      return <Sparkles className={className} />;
    case 'barriers':
      return <Users className={className} />;
  }
};

function getScenarioThemeCompletion(
  scenario: ScenarioQuestionItem,
  response?: ScenarioResponse
): Record<AssessmentThemeKey, boolean> {
  const r = response || {};
  const recogniseDone = Boolean(r.recognitionOptionId);
  const actionDone = Boolean(r.responseOptionId);
  const confidenceDone = typeof r.confidence === 'number';
  const barriersDone =
    Boolean(r.selectedBarriers && r.selectedBarriers.length > 0) &&
    (!scenario.bystanderReflectionPrompt || Boolean(r.bystanderReflection));

  return {
    confidence: confidenceDone,
    barriers: barriersDone,
    recognise: recogniseDone,
    action: actionDone
  };
}

function getNextIncompleteTheme(
  completion: Record<AssessmentThemeKey, boolean>,
  afterTheme?: AssessmentThemeKey
): AssessmentThemeKey | null {
  if (afterTheme) {
    const startIdx = ASSESSMENT_THEME_ORDER.indexOf(afterTheme);
    for (let i = startIdx + 1; i < ASSESSMENT_THEME_ORDER.length; i++) {
      const key = ASSESSMENT_THEME_ORDER[i];
      if (!completion[key]) return key;
    }
  }
  for (const key of ASSESSMENT_THEME_ORDER) {
    if (!completion[key]) return key;
  }
  return null;
}

const EXCLUSIVE_BARRIER_OPTIONS = ['Nothing would stop me stepping in'];

function isExclusiveBarrier(label: string): boolean {
  return EXCLUSIVE_BARRIER_OPTIONS.includes(label);
}

const SCENARIO_PALETTES = [
  {
    expandedBorder: 'border-[#d7d8d7] border-t-4 border-t-[#d0011b]',
    headerBg: 'bg-[#fdf3f2]',
    accentText: 'text-[#d0011b]',
    divider: 'border-[#ebd4d3]',
    progressFill: 'bg-[#d0011b]'
  },
  {
    expandedBorder: 'border-[#d7d8d7] border-t-4 border-t-[#287286]',
    headerBg: 'bg-[#f1f7f8]',
    accentText: 'text-[#287286]',
    divider: 'border-[#d4e2e5]',
    progressFill: 'bg-[#287286]'
  },
  {
    expandedBorder: 'border-[#d7d8d7] border-t-4 border-t-[#046b2e]',
    headerBg: 'bg-[#eef6f0]',
    accentText: 'text-[#046b2e]',
    divider: 'border-[#bfd9c5]',
    progressFill: 'bg-[#046b2e]'
  }
] as const;

export const ScenarioSection: React.FC<ScenarioSectionProps> = ({
  scenarioIndex,
  scenarios,
  responses,
  contextSetting,
  onUpdateResponse,
  onSelectScenario,
  onNext,
  onPrev,
  onReset
}) => {
  const scenario = scenarios[scenarioIndex] || scenarios[0];
  const palette = SCENARIO_PALETTES[scenarioIndex % SCENARIO_PALETTES.length];
  const savedResponse = scenario ? responses[scenario.id] : undefined;
  const tailoring =
    CONTEXT_TAILORING[contextSetting] || CONTEXT_TAILORING[CONTEXT_SETTINGS[0]];

  const [activeView, setActiveView] = useState<ScenarioViewMode>(() => {
    if (!scenario) return 'confidence';
    const initialCompletion = getScenarioThemeCompletion(scenario, savedResponse);
    return getNextIncompleteTheme(initialCompletion) ?? 'summary';
  });

  const stepRailRef = useRef<HTMLDivElement | null>(null);
  const prevScenarioIdRef = useRef<string | undefined>(undefined);
  const hadResponsesRef = useRef<boolean>(Object.keys(responses).length > 0);

  // Sync active view cleanly when switching scenarios or after full Reset
  useEffect(() => {
    if (!scenario) return;
    const totalSavedCount = Object.keys(responses).length;
    const scenarioChanged = prevScenarioIdRef.current !== scenario.id;
    const wasReset = hadResponsesRef.current && totalSavedCount === 0;

    prevScenarioIdRef.current = scenario.id;
    hadResponsesRef.current = totalSavedCount > 0;

    if (!scenarioChanged && !wasReset) return;

    const currentSaved = responses[scenario.id];
    const nextIncomplete = getNextIncompleteTheme(
      getScenarioThemeCompletion(scenario, currentSaved)
    );
    setActiveView(nextIncomplete ?? 'summary');

    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    scrollToTop();
    const frameId = requestAnimationFrame(scrollToTop);
    const timer = setTimeout(scrollToTop, 25);
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(timer);
    };
  }, [scenarioIndex, scenario, responses]);

  if (!scenario) return null;

  const r = savedResponse || {};
  const completion = getScenarioThemeCompletion(scenario, r);
  const completedThemesCount = Object.values(completion).filter(Boolean).length;
  const remainingThemesCount = ASSESSMENT_THEME_ORDER.length - completedThemesCount;
  const isFullyCompleted = completedThemesCount === ASSESSMENT_THEME_ORDER.length;
  const isInProgress = completedThemesCount > 0 && !isFullyCompleted;

  const recognitionAligned = r.recognitionOptionId === scenario.correctRecognitionOptionId;
  const responseAligned = r.responseOptionId === scenario.correctResponseOptionId;
  const hasRecognition = Boolean(r.recognitionOptionId);
  const selectedConfidenceObj = CONFIDENCE_SCALE.find(c => c.value === r.confidence);

  // Overall progress across all scenarios
  const allScenarioProgress = scenarios.map(s => {
    const c = getScenarioThemeCompletion(s, responses[s.id]);
    const done = Object.values(c).filter(Boolean).length;
    return {
      id: s.id,
      doneCount: done,
      isCompleted: done === ASSESSMENT_THEME_ORDER.length,
      isStarted: done > 0
    };
  });
  const completedScenariosTotal = allScenarioProgress.filter(item => item.isCompleted).length;
  const remainingScenariosTotal = scenarios.length - completedScenariosTotal;

  const switchView = (nextView: ScenarioViewMode) => {
    setActiveView(nextView);
    requestAnimationFrame(() => {
      const railEl = stepRailRef.current;
      if (!railEl) return;
      const rect = railEl.getBoundingClientRect();
      // Gently bring step rail back into view only if user had scrolled past it
      if (rect.top < 138) {
        window.scrollTo({
          top: Math.max(0, rect.top + window.scrollY - 144),
          behavior: 'smooth'
        });
      }
    });
  };

  const toggleBarrierOption = (barrier: string) => {
    const current = r.selectedBarriers || [];
    const alreadySelected = current.includes(barrier);

    if (isExclusiveBarrier(barrier)) {
      onUpdateResponse(scenario.id, {
        selectedBarriers: alreadySelected ? [] : [barrier]
      });
      return;
    }

    const withoutExclusive = current.filter(item => !isExclusiveBarrier(item));
    const updated = alreadySelected
      ? withoutExclusive.filter(item => item !== barrier)
      : [...withoutExclusive, barrier];

    onUpdateResponse(scenario.id, { selectedBarriers: updated });
  };

  const handlePrevClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    onPrev();
  };

  const handleNextClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    onNext();
  };

  const getContinueTarget = (
    currentTheme: AssessmentThemeKey
  ): {
    targetView: ScenarioViewMode;
    label: string;
  } => {
    const nextIncomplete = getNextIncompleteTheme(completion, currentTheme);
    if (nextIncomplete) {
      const nextTheme = ASSESSMENT_THEMES[nextIncomplete];
      return {
        targetView: nextIncomplete,
        label: `Next: ${nextTheme.title}`
      };
    }
    return {
      targetView: 'summary',
      label: 'See scenario summary'
    };
  };

  const renderConfidenceStep = () => {
    const isAnswered = completion.confidence && selectedConfidenceObj;
    const { targetView, label } = getContinueTarget('confidence');

    return (
      <div>
        <p className="text-xs sm:text-[13px] text-[#1d1a1c] font-bold mb-3 leading-snug">
          How confident would you feel stepping in to help someone in this situation?
        </p>

        <div
          className="grid grid-cols-5 gap-1.5"
          role="radiogroup"
          aria-label={`Confidence rating for ${scenario.scenarioTitle}`}
        >
          {CONFIDENCE_SCALE.map(level => {
            const isSelected = r.confidence === level.value;
            return (
              <button
                key={level.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${level.value} - ${level.label}`}
                onClick={() =>
                  onUpdateResponse(scenario.id, {
                    confidence: level.value as ConfidenceRating
                  })
                }
                className={`min-h-[44px] py-2 px-1 rounded-xl border-2 font-black text-xs flex flex-col items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287286] ${
                  isSelected
                    ? 'bg-[#287286] border-[#287286] text-white shadow-xs'
                    : 'bg-white border-[#d7d8d7] hover:border-[#287286] text-[#1d1a1c]'
                }`}
              >
                <span className="text-sm font-black tabular-nums">
                  {level.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] font-bold text-[#525052] mt-1.5">
          <span>1 = Not at all confident</span>
          <span>5 = Very confident</span>
        </div>

        {/* Instant progressive feedback upon selection */}
        <AnimatePresence initial={false}>
          {isAnswered && selectedConfidenceObj && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <GuidanceCallout className="mt-3.5">
                <strong className="block font-black text-[#1d1a1c] mb-1">
                  Rated {selectedConfidenceObj.value} of 5 — {selectedConfidenceObj.label}
                </strong>
                <span>
                  {selectedConfidenceObj.value <= 2
                    ? `It’s completely okay to feel unsure before you start. ${CONFIDENCE_PHRASES[1]} ${CONFIDENCE_PHRASES[0]}`
                    : selectedConfidenceObj.value === 3
                    ? `${CONFIDENCE_PHRASES[2]} ${CONFIDENCE_PHRASES[4]}`
                    : `${CONFIDENCE_PHRASES[0]} ${CONFIDENCE_PHRASES[1]}`}
                </span>
              </GuidanceCallout>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4">
          <button
            type="button"
            disabled={!isAnswered}
            onClick={() => switchView(targetView)}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287286] ${
              isAnswered
                ? 'bg-[#287286] hover:bg-[#193351] text-white cursor-pointer shadow-2xs'
                : 'bg-[#f6f6f6] border-2 border-[#d7d8d7] text-[#525052] cursor-not-allowed'
            }`}
          >
            <span>{isAnswered ? label : 'Choose a rating above to continue'}</span>
            {isAnswered && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>
      </div>
    );
  };

  const renderBarriersStep = () => {
    const t = ASSESSMENT_THEMES.barriers;
    const selectedBarriers = r.selectedBarriers || [];
    const hasBarriers = selectedBarriers.length > 0;
    const needsReflection = Boolean(scenario.bystanderReflectionPrompt);
    const hasReflection = !needsReflection || Boolean(r.bystanderReflection);
    const isComplete = hasBarriers && hasReflection;
    const { targetView, label } = getContinueTarget('barriers');

    const continuePrompt = !hasBarriers
      ? 'Select one or more options above to continue'
      : 'Answer the question below to continue';

    return (
      <div>
        <p className="text-xs sm:text-[13px] text-[#1d1a1c] font-bold mb-1 leading-snug">
          {scenario.barrierPrompt}
        </p>
        <p className="text-[11px] font-semibold text-[#525052] mb-2.5">
          Select all that apply.
        </p>
        {tailoring.barriersPromptHint && (
          <div className="mb-3 p-3 rounded-xl bg-[#fef9e7] border border-[#f0d075] text-xs text-[#1d1a1c] space-y-1.5 leading-relaxed">
            <span className="block text-[11px] font-black text-[#1d1a1c]">
              {tailoring.barriersPromptHint.heading}
            </span>
            <p className="font-bold text-[#1d1a1c]">
              {tailoring.barriersPromptHint.ask}
            </p>
            <p className="text-[11px] font-semibold text-[#1d1a1c]">
              {tailoring.barriersPromptHint.tip}
            </p>
          </div>
        )}

        <div
          className="space-y-1.5"
          role="group"
          aria-label={`${scenario.barrierPrompt} (select all that apply)`}
        >
          {scenario.barrierOptions.map(barrier => {
            const isSelected = selectedBarriers.includes(barrier);
            const isExclusive = isExclusiveBarrier(barrier);
            const solution = BARRIER_SOLUTIONS[barrier];

            return (
              <div
                key={barrier}
                className={`rounded-xl border-2 bg-white transition-all overflow-hidden ${
                  isSelected
                    ? isExclusive
                      ? 'border-[#1d1a1c] shadow-2xs'
                      : `${t.activeBorderClass} shadow-2xs`
                    : 'border-[#d7d8d7] hover:border-[#c97b00]'
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  onClick={() => toggleBarrierOption(barrier)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 bg-white text-left text-xs flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${t.ringClass} ${
                    isSelected
                      ? isExclusive
                        ? 'text-[#1d1a1c] font-black'
                        : `${t.accentText} font-black`
                      : 'text-[#1d1a1c] font-bold'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? isExclusive
                          ? 'bg-[#1d1a1c] border-[#1d1a1c] text-white'
                          : `${t.solidBgClass} ${t.activeBorderClass} text-white`
                        : 'border-[#525052] bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                  </span>
                  <span className="leading-snug">{barrier}</span>
                </button>

                {/* Progressive disclosure: reveal guidance directly under each chosen option */}
                <AnimatePresence initial={false}>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#e95351]/35 bg-[#fdf3f2] px-3.5 py-3 flex items-start gap-2.5">
                        <div
                          className="w-5 h-5 rounded-full bg-[#d0011b] text-white flex items-center justify-center shrink-0 mt-0.5"
                          aria-hidden="true"
                        >
                          <Heart className="w-3 h-3 fill-white" />
                        </div>
                        <p className="text-xs font-semibold text-[#1d1a1c] leading-relaxed">
                          <strong className="font-black">British Red Cross barrier guidance: </strong>
                          {isExclusive
                            ? `${CONFIDENCE_PHRASES[3]} Stepping forward calmly also helps break the bystander effect so people around you feel able to join in too.`
                            : solution?.brcGuidanceSolution ||
                              'Remember that calling 999 is always helping, and first aid can be simple practical steps using everyday items.'}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Bystander Influence Reflective Question where mapped */}
        {scenario.bystanderReflectionPrompt &&
          scenario.bystanderReflectionOptions && (
            <div className="mt-4 pt-3 border-t border-[#d7d8d7]">
              <p className="text-xs text-[#1d1a1c] font-black mb-2 leading-snug">
                {scenario.bystanderReflectionPrompt}
              </p>
              <div
                className="space-y-1.5"
                role="radiogroup"
                aria-label={scenario.bystanderReflectionPrompt}
              >
                {scenario.bystanderReflectionOptions.map(opt => {
                  const isSelected = r.bystanderReflection === opt;

                  return (
                    <div
                      key={opt}
                      className={`rounded-xl border-2 bg-white transition-all overflow-hidden ${
                        isSelected
                          ? `${t.activeBorderClass} shadow-2xs`
                          : 'border-[#d7d8d7] hover:border-[#c97b00]'
                      }`}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() =>
                          onUpdateResponse(scenario.id, {
                            bystanderReflection: opt
                          })
                        }
                        className={`w-full min-h-[44px] px-3.5 py-2.5 bg-white text-xs flex items-center gap-3 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${t.ringClass} ${
                          isSelected
                            ? `${t.accentText} font-black`
                            : 'text-[#1d1a1c] font-bold'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isSelected
                              ? `${t.solidBgClass} ${t.activeBorderClass} text-white`
                              : 'border-[#525052] bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3px]" />}
                        </span>
                        <span>{opt}</span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isSelected && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-[#e95351]/35 bg-[#fdf3f2] px-3.5 py-2.5 flex items-start gap-2.5">
                              <div
                                className="w-5 h-5 rounded-full bg-[#d0011b] text-white flex items-center justify-center shrink-0 mt-0.5"
                                aria-hidden="true"
                              >
                                <Heart className="w-3 h-3 fill-white" />
                              </div>
                              <p className="text-xs font-semibold text-[#1d1a1c] leading-relaxed">
                                Seeing one person pause to help often breaks the bystander effect and encourages others nearby to step in too.
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        <div className="mt-4">
          <button
            type="button"
            disabled={!isComplete}
            onClick={() => switchView(targetView)}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${t.ringClass} ${
              isComplete
                ? `${t.solidBgClass} hover:opacity-90 text-white cursor-pointer shadow-2xs`
                : 'bg-[#f6f6f6] border-2 border-[#d7d8d7] text-[#525052] cursor-not-allowed'
            }`}
          >
            <span>{isComplete ? label : continuePrompt}</span>
            {isComplete && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>
      </div>
    );
  };

  const renderRecogniseStep = () => {
    const t = ASSESSMENT_THEMES.recognise;
    const isAnswered = completion.recognise;
    const { targetView, label } = getContinueTarget('recognise');

    return (
      <div>
        <p className="text-xs sm:text-[13px] font-black text-[#1d1a1c] mb-2.5 leading-snug">
          {scenario.recognitionPrompt}
        </p>

        <div
          className="space-y-2"
          role="radiogroup"
          aria-label={scenario.recognitionPrompt}
        >
          {scenario.recognitionOptions.map(opt => {
            const isSelected = r.recognitionOptionId === opt.id;

            return (
              <div
                key={opt.id}
                className={`rounded-xl border-2 bg-white transition-all overflow-hidden ${
                  isSelected
                    ? `${t.activeBorderClass} shadow-2xs`
                    : 'border-[#d7d8d7] hover:border-[#1d1a1c]'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() =>
                    onUpdateResponse(scenario.id, {
                      recognitionOptionId: opt.id
                    })
                  }
                  className={`w-full min-h-[48px] p-3.5 bg-white text-left flex items-start gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${t.ringClass}`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? `${t.solidBgClass} ${t.activeBorderClass} text-white`
                        : 'border-[#525052] bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3px]" />}
                  </div>
                  <span className="text-xs font-bold leading-snug text-[#1d1a1c]">
                    {opt.label}
                  </span>
                </button>

                {/* Instant feedback directly beneath chosen answer */}
                <AnimatePresence initial={false}>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className={`border-t ${t.borderClass} bg-white px-3.5 py-3 space-y-2`}>
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-black ${
                              recognitionAligned
                                ? `${t.solidBgClass} text-white`
                                : 'bg-[#fdf3f2] text-[#9d1f21] border border-[#e95351]/50'
                            }`}
                          >
                            {recognitionAligned
                              ? 'Matches British Red Cross guidance'
                              : 'What to look for'}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#1d1a1c] leading-relaxed">
                          {recognitionAligned
                            ? 'You spotted the key warning signs highlighted in British Red Cross guidance.'
                            : `British Red Cross guidance highlights: ${
                                scenario.recognitionOptions.find(
                                  o => o.id === scenario.correctRecognitionOptionId
                                )?.label
                              }`}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-4">
          <button
            type="button"
            disabled={!isAnswered}
            onClick={() => switchView(targetView)}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${t.ringClass} ${
              isAnswered
                ? `${t.solidBgClass} hover:opacity-90 text-white cursor-pointer shadow-2xs`
                : 'bg-[#f6f6f6] border-2 border-[#d7d8d7] text-[#525052] cursor-not-allowed'
            }`}
          >
            <span>{isAnswered ? label : 'Select an answer above to continue'}</span>
            {isAnswered && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>
      </div>
    );
  };

  const renderActionStep = () => {
    const t = ASSESSMENT_THEMES.action;
    const isAnswered = completion.action;
    const isFeedbackAligned = hasRecognition
      ? recognitionAligned && responseAligned
      : responseAligned;
    const { targetView, label } = getContinueTarget('action');

    return (
      <div>
        <p className="text-xs sm:text-[13px] font-black text-[#1d1a1c] mb-2.5 leading-snug">
          {scenario.responsePrompt}
        </p>

        <div
          className="space-y-2"
          role="radiogroup"
          aria-label={scenario.responsePrompt}
        >
          {scenario.responseOptions.map(opt => {
            const isSelected = r.responseOptionId === opt.id;

            return (
              <div
                key={opt.id}
                className={`rounded-xl border-2 bg-white transition-all overflow-hidden ${
                  isSelected
                    ? `${t.activeBorderClass} shadow-2xs`
                    : 'border-[#d7d8d7] hover:border-[#1d1a1c]'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() =>
                    onUpdateResponse(scenario.id, {
                      responseOptionId: opt.id
                    })
                  }
                  className={`w-full min-h-[48px] p-3.5 bg-white text-left flex items-start gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${t.ringClass}`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? `${t.solidBgClass} ${t.activeBorderClass} text-white`
                        : 'border-[#525052] bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3px]" />}
                  </div>
                  <span className="text-xs font-bold leading-snug text-[#1d1a1c]">
                    {opt.label}
                  </span>
                </button>

                {/* Instant feedback directly beneath chosen answer */}
                <AnimatePresence initial={false}>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className={`border-t ${t.borderClass} bg-white px-3.5 py-3.5`}>
                        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-black ${
                              isFeedbackAligned
                                ? 'bg-[#046b2e] text-white'
                                : 'bg-[#fdf3f2] text-[#9d1f21] border border-[#e95351]/50'
                            }`}
                          >
                            {isFeedbackAligned
                              ? 'Matches British Red Cross guidance'
                              : 'Something to build on'}
                          </span>
                        </div>

                        <p className="text-xs font-black text-[#1d1a1c] mb-2">
                          First aid skill involved: {scenario.skillDisplayLabel}
                        </p>

                        {!isFeedbackAligned && (
                          <div className="mb-2.5 p-2.5 rounded-xl bg-[#f6f6f6] border border-[#d7d8d7] text-xs font-bold text-[#1d1a1c] space-y-1">
                            {hasRecognition && !recognitionAligned && (
                              <p>
                                <span className="font-black">What to look for:</span>{' '}
                                {
                                  scenario.recognitionOptions.find(
                                    o => o.id === scenario.correctRecognitionOptionId
                                  )?.label
                                }
                              </p>
                            )}
                            {!responseAligned && (
                              <p>
                                <span className="font-black">Key action:</span>{' '}
                                {
                                  scenario.responseOptions.find(
                                    o => o.id === scenario.correctResponseOptionId
                                  )?.label
                                }
                              </p>
                            )}
                          </div>
                        )}

                        <p className="text-xs text-[#1d1a1c] font-semibold leading-relaxed mb-2.5">
                          {scenario.feedbackSummary}
                        </p>

                        <div className="space-y-1.5 text-xs text-[#1d1a1c]">
                          <div className="flex items-start gap-2">
                            <PhoneCall className="w-3.5 h-3.5 text-[#d0011b] shrink-0 mt-0.5" />
                            <span className="font-bold leading-snug">
                              <strong className="font-black">999:</strong>{' '}
                              {scenario.whenToCall999}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <Lightbulb className="w-3.5 h-3.5 text-[#287286] shrink-0 mt-0.5" />
                            <span className="font-bold leading-snug">
                              <strong className="font-black">Everyday items:</strong>{' '}
                              {scenario.everydayItemsTip}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-4">
          <button
            type="button"
            disabled={!isAnswered}
            onClick={() => switchView(targetView)}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${t.ringClass} ${
              isAnswered
                ? targetView === 'summary'
                  ? 'bg-[#046b2e] hover:bg-[#035926] text-white cursor-pointer shadow-2xs'
                  : `${t.solidBgClass} hover:opacity-90 text-white cursor-pointer shadow-2xs`
                : 'bg-[#f6f6f6] border-2 border-[#d7d8d7] text-[#525052] cursor-not-allowed'
            }`}
          >
            {isAnswered && targetView === 'summary' && (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{isAnswered ? label : 'Select an action above to continue'}</span>
            {isAnswered && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>
      </div>
    );
  };

  const renderSummaryView = () => (
    <div className="space-y-3.5">
      <div className="rounded-2xl border-2 border-[#046b2e] bg-white p-4 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#046b2e] text-white text-[11px] font-black">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Scenario complete</span>
          </span>
          <button
            type="button"
            onClick={() => switchView('confidence')}
            className="text-[11px] font-black text-[#287286] hover:text-[#046b2e] underline underline-offset-2 cursor-pointer"
          >
            Review your answers
          </button>
        </div>

        <div>
          <p className="text-[11px] font-black text-[#525052]">
            First aid skill involved
          </p>
          <p className="font-display font-black text-sm sm:text-base text-[#1d1a1c] leading-snug">
            {scenario.skillDisplayLabel}
          </p>
        </div>

        {scenario.summaryBreakdown ? (
          <div className="space-y-3">
            {/* Situation Breakdown Card */}
            <div className="rounded-2xl bg-[#f6f6f6] border border-[#d7d8d7] p-3.5">
              <h3 className="text-xs font-black text-[#1d1a1c] mb-2">
                The situation and what to notice
              </h3>
              <ul className="space-y-1.5">
                {scenario.summaryBreakdown.situationBullets.map(bullet => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2 text-xs font-semibold text-[#1d1a1c] leading-relaxed"
                  >
                    <span
                      aria-hidden="true"
                      className="text-[#d0011b] font-black shrink-0"
                    >
                      -
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Everyday First Aid Steps and Key Action Card */}
            <div className="rounded-2xl bg-[#f6f6f6] border border-[#d7d8d7] p-3.5 space-y-2.5">
              <h3 className="text-xs font-black text-[#193351]">
                Everyday first aid steps and key action
              </h3>

              <div className="rounded-xl bg-white border border-[#193351]/30 px-3 py-2.5 text-xs text-[#1d1a1c] leading-relaxed">
                <span className="font-black text-[#193351]">Key action: </span>
                <span className="font-bold">
                  {scenario.summaryBreakdown.keyAction}
                </span>
              </div>

              <ol className="space-y-1.5">
                {scenario.summaryBreakdown.everydaySteps.map((stepText, idx) => (
                  <li
                    key={stepText}
                    className="rounded-xl bg-white border border-[#d7d8d7] px-3 py-2.5 flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-md bg-[#193351] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-[#1d1a1c] leading-relaxed">
                      {stepText}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs font-semibold text-[#1d1a1c] leading-relaxed">
              {scenario.feedbackSummary}
            </p>
            <p className="text-xs font-bold text-[#1d1a1c] leading-snug">
              <strong className="font-black">999:</strong> {scenario.whenToCall999}
            </p>
          </>
        )}

        {tailoring.scenarioTips[scenario.id] && (() => {
          const tip = tailoring.scenarioTips[scenario.id];
          return (
            <div className="rounded-2xl bg-[#f1f7f8] border border-[#d4e2e5] p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="font-black text-[#287286]">
                  {tailoring.scenarioTipTitle}
                </p>
                <span className="px-2 py-0.5 rounded-md bg-white border border-[#d4e2e5] text-[10px] font-black text-[#287286]">
                  {tailoring.shortBadge}
                </span>
              </div>
              <div className="space-y-1.5 text-[#1d1a1c] leading-relaxed">
                <p className="font-semibold">
                  <strong className="font-black">{tip.askLabel}: </strong>
                  {tip.ask}
                </p>
                <p className="font-semibold">
                  <strong className="font-black">{tip.guideLabel}: </strong>
                  {tip.guide}
                </p>
                <p className="font-semibold">
                  <strong className="font-black">{tip.takeawayLabel}: </strong>
                  {tip.takeaway}
                </p>
              </div>
            </div>
          );
        })()}

        <button
          onClick={handleNextClick}
          className="w-full min-h-[48px] py-3.5 px-4 bg-[#d0011b] hover:bg-[#9d1f21] text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#d0011b]"
          type="button"
        >
          <span>
            {scenarioIndex < scenarios.length - 1
              ? `Continue to scenario ${scenarioIndex + 2}`
              : 'See your summary'}
          </span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );

  const activeTheme =
    activeView !== 'summary' ? ASSESSMENT_THEMES[activeView] : null;

  return (
    <div className="flex flex-col pb-24 max-w-md mx-auto px-4 pt-2 text-[#1d1a1c]">
      {/* Top Scenario Navigation & Reset */}
      <div className="flex items-center justify-between mb-3 gap-2">
        <button
          onClick={handlePrevClick}
          className="text-xs font-black text-[#1d1a1c] hover:text-[#d0011b] flex items-center gap-1 cursor-pointer min-h-[44px] min-w-[44px] py-2 px-2.5 rounded-lg hover:bg-white border-2 border-transparent hover:border-[#d7d8d7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
          type="button"
          aria-label={
            scenarioIndex === 0
              ? 'Go back to profile'
              : `Go back to scenario ${scenarioIndex}`
          }
        >
          <ArrowLeft className="w-4 h-4 text-[#1d1a1c]" />
          <span>{scenarioIndex === 0 ? 'Profile' : `Scenario ${scenarioIndex}`}</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs font-black text-[#1d1a1c] bg-white px-3 py-2 rounded-lg border-2 border-[#d7d8d7] min-h-[44px] shadow-2xs tabular-nums">
          <span>
            Scenario {scenarioIndex + 1} of {scenarios.length}
          </span>
        </div>

        <button
          onClick={onReset}
          className="text-xs font-black text-[#1d1a1c] hover:text-[#d0011b] flex items-center gap-1 cursor-pointer min-h-[44px] py-2 px-3 rounded-lg bg-white hover:bg-[#f6f6f6] border-2 border-[#d7d8d7] hover:border-[#525052] transition-colors shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
          type="button"
          title="Reset checker and start over"
          aria-label="Reset checker and start over"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#1d1a1c]" />
          <span>Reset</span>
        </button>
      </div>

      {/* Compact Overall Scenario Progress Bar */}
      <div className="bg-white rounded-2xl border border-[#d7d8d7] px-3.5 py-2.5 mb-3.5 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-black text-[#1d1a1c]">
            Overall progress
          </span>
          <span
            className={`text-xs font-black tabular-nums ${
              remainingScenariosTotal === 0 ? 'text-[#046b2e]' : 'text-[#525052]'
            }`}
          >
            {completedScenariosTotal} of {scenarios.length} scenarios completed
          </span>
        </div>

        <div
          className={`grid ${scenarios.length === 3 ? 'grid-cols-3 gap-1.5' : 'grid-cols-9 gap-1'}`}
          role="progressbar"
          aria-label="Overall scenario progress"
          aria-valuenow={completedScenariosTotal}
          aria-valuemin={0}
          aria-valuemax={scenarios.length}
        >
          {allScenarioProgress.map((item, idx) => {
            const isCurrent = idx === scenarioIndex;
            const itemPalette = SCENARIO_PALETTES[idx % SCENARIO_PALETTES.length];
            const barColor = item.isCompleted
              ? 'bg-[#046b2e]'
              : isCurrent
              ? itemPalette.progressFill
              : item.isStarted
              ? 'bg-[#525052]'
              : 'bg-[#d7d8d7]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScenario(idx)}
                title={`Scenario ${idx + 1}`}
                aria-label={`Go to scenario ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1a1c] ${barColor} ${
                  isCurrent ? 'ring-2 ring-[#1d1a1c]/35 ring-offset-1' : 'hover:opacity-85'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Cohesive Single-Scenario Stepper Card */}
      <section
        key={scenario.id}
        aria-labelledby={`heading-${scenario.id}`}
        className={`rounded-3xl border bg-white shadow-xs transition-colors overflow-hidden ${palette.expandedBorder}`}
      >
        {/* Scenario Header */}
        <div className={`w-full p-4 sm:p-5 text-left ${palette.headerBg}`}>
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-black ${palette.accentText}`}>
              <MapPin className={`w-3.5 h-3.5 shrink-0 ${palette.accentText}`} />
              <span>{scenario.settingLabel}</span>
            </span>

            <div className="flex items-center gap-2">
              {isFullyCompleted ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-[#046b2e] text-[11px] font-black text-[#046b2e]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#046b2e]" />
                  <span>Completed</span>
                </span>
              ) : isInProgress ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-[#d7d8d7] text-[11px] font-black text-[#1d1a1c] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#287286]" />
                  <span>{completedThemesCount} of 4 done</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-[#d7d8d7] text-[11px] font-bold text-[#525052] tabular-nums">
                  <CircleDashed className="w-3.5 h-3.5 text-[#525052]" />
                  <span>4 quick steps</span>
                </span>
              )}
            </div>
          </div>

          <h2
            id={`heading-${scenario.id}`}
            className="font-display font-black text-base sm:text-lg text-[#1d1a1c] leading-snug"
          >
            {scenario.scenarioTitle}
          </h2>
          {isFullyCompleted && (
            <p className="text-xs font-black text-[#046b2e] mt-1">
              First aid skill involved: {scenario.skillDisplayLabel}
            </p>
          )}
        </div>

        {/* Scenario Body */}
        <div
          id={`panel-${scenario.id}`}
          className={`px-4 sm:px-5 pb-5 pt-3.5 border-t ${palette.divider} bg-white`}
        >
          {/* Situation Context */}
          <div className="p-3.5 rounded-2xl bg-[#f6f6f6] border border-[#d7d8d7] text-xs sm:text-[13px] text-[#1d1a1c] font-semibold leading-relaxed mb-4">
            {scenario.situation}
          </div>

          {/* Interactive 4-Step Progress & Navigation Rail */}
          <div ref={stepRailRef} className="mb-3.5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-black text-[#1d1a1c]">
                {activeTheme
                  ? `Step ${activeTheme.stepNumber} of 4`
                  : 'Scenario summary'}
              </span>
              <span
                className={`text-[11px] font-bold tabular-nums ${
                  remainingThemesCount === 0 ? 'text-[#046b2e]' : 'text-[#525052]'
                }`}
              >
                {remainingThemesCount === 0
                  ? 'All 4 steps completed'
                  : `${remainingThemesCount} ${
                      remainingThemesCount === 1 ? 'step' : 'steps'
                    } left`}
              </span>
            </div>

            <div
              className="grid grid-cols-4 gap-1.5"
              role="tablist"
              aria-label="Scenario reflection steps"
            >
              {ASSESSMENT_THEME_ORDER.map(themeKey => {
                const t = ASSESSMENT_THEMES[themeKey];
                const isActive = activeView === themeKey;
                const isDone = completion[themeKey];

                return (
                  <button
                    key={themeKey}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => switchView(themeKey)}
                    className={`min-h-[46px] px-1.5 py-1.5 rounded-xl border-2 text-center flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${t.ringClass} ${
                      isActive
                        ? `${t.tintBg} ${t.activeBorderClass} shadow-2xs`
                        : isDone
                        ? 'bg-[#eef6f0] border-[#bfd9c5] hover:border-[#046b2e]'
                        : 'bg-white border-[#d7d8d7] hover:border-[#525052]'
                    }`}
                  >
                    <span className="flex items-center justify-center gap-1">
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#046b2e]" />
                      ) : (
                        <span
                          className={`text-[11px] font-black tabular-nums ${
                            isActive ? t.accentText : 'text-[#525052]'
                          }`}
                        >
                          {t.stepNumber}
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-[10.5px] sm:text-[11px] font-black leading-tight ${
                        isActive ? t.accentText : 'text-[#1d1a1c]'
                      }`}
                    >
                      {t.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {isFullyCompleted && (
              <button
                type="button"
                onClick={() => switchView('summary')}
                className={`mt-2 w-full min-h-[40px] px-3 py-2 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#046b2e] ${
                  activeView === 'summary'
                    ? 'bg-[#046b2e] border-[#046b2e] text-white shadow-2xs'
                    : 'bg-[#eef6f0] border-[#046b2e]/50 hover:border-[#046b2e] text-[#046b2e]'
                }`}
              >
                <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {activeView === 'summary'
                    ? 'Viewing scenario summary'
                    : 'View scenario summary'}
                </span>
              </button>
            )}
          </div>

          {/* Active Step or Summary Container */}
          <AnimatePresence mode="wait" initial={false}>
            {activeView === 'summary' ? (
              <motion.div
                key={`summary-${scenario.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                {renderSummaryView()}
              </motion.div>
            ) : activeTheme ? (
              <motion.div
                key={`theme-${scenario.id}-${activeView}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className={`rounded-2xl border-2 overflow-hidden bg-white ${activeTheme.activeBorderClass}`}
              >
                {/* Active Theme Title Header */}
                <div className={`px-3.5 sm:px-4 py-3 border-b ${activeTheme.borderClass} ${activeTheme.tintBg} flex items-center gap-2.5`}>
                  <span
                    className={`w-7 h-7 rounded-lg bg-white border ${activeTheme.borderClass} flex items-center justify-center shrink-0`}
                  >
                    <ThemeIcon
                      themeKey={activeView}
                      className={`w-4 h-4 ${activeTheme.accentText}`}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-black leading-tight ${activeTheme.headerText}`}>
                      {activeTheme.stepNumber}. {activeTheme.title}
                    </p>
                    <p
                      className={`text-[11px] font-semibold mt-0.5 leading-snug ${
                        activeView === 'barriers' ? 'text-[#1d1a1c]' : 'text-[#525052]'
                      }`}
                    >
                      {activeTheme.guidingQuestion}
                    </p>
                  </div>
                  {completion[activeView] && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#046b2e]/50 text-[10px] font-black text-[#046b2e] shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-[#046b2e]" />
                      <span>Done</span>
                    </span>
                  )}
                </div>

                {/* Active Theme Question & Immediate Feedback */}
                <div className="p-3.5 sm:p-4 bg-white">
                  {activeView === 'confidence' && renderConfidenceStep()}
                  {activeView === 'barriers' && renderBarriersStep()}
                  {activeView === 'recognise' && renderRecogniseStep()}
                  {activeView === 'action' && renderActionStep()}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </section>

      {/* Clean Bottom Navigation Row (No Duplicate Primary CTAs) */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          onClick={handlePrevClick}
          className="min-h-[44px] py-2.5 px-4 bg-white border-2 border-[#d7d8d7] hover:border-[#1d1a1c] hover:bg-[#f6f6f6] text-[#1d1a1c] font-black text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
          type="button"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{scenarioIndex === 0 ? 'Back to profile' : `Back to scenario ${scenarioIndex}`}</span>
        </button>

        {activeView !== 'summary' && (
          <button
            onClick={handleNextClick}
            className="min-h-[44px] py-2.5 px-4 bg-white border-2 border-[#d7d8d7] hover:border-[#d0011b] text-[#1d1a1c] hover:text-[#d0011b] font-black text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
            type="button"
          >
            <span>
              {scenarioIndex < scenarios.length - 1
                ? `Skip to scenario ${scenarioIndex + 2}`
                : 'Go to summary'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
