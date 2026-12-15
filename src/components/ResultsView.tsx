/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  ExternalLink,
  Heart,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Share2,
  Shield,
  Sparkles,
  Sprout,
  Users
} from 'lucide-react';
import { GuidanceCallout } from './GuidanceCallout';
import {
  AiSummaryResult,
  CheckerReport,
  ConfidenceRating,
  UserProfile
} from '../types';
import {
  BYSTANDER_EFFECT_VIDEO,
  CONFIDENCE_PHRASES,
  CONFIDENCE_SCALE,
  CONTEXT_SETTINGS,
  CONTEXT_TAILORING,
  ONWARD_SHARE_URL
} from '../data';

interface ResultsViewProps {
  report: CheckerReport;
  userProfile: UserProfile;
  endConfidence: ConfidenceRating | null;
  onSetEndConfidence: (val: ConfidenceRating) => void;
  onRestart: () => void;
  onOpenShare: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  report,
  userProfile,
  endConfidence,
  onSetEndConfidence,
  onRestart
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [socialToast, setSocialToast] = useState<string | null>(null);
  const [expandedSkills, setExpandedSkills] = useState<Record<string, boolean>>({});
  const [aiSummary, setAiSummary] = useState<AiSummaryResult | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(true);
  const [aiError, setAiError] = useState<string | null>(null);
  const [summaryFetchedSignature, setSummaryFetchedSignature] = useState<string>('');

  const tailoring =
    CONTEXT_TAILORING[userProfile.contextSetting] ||
    CONTEXT_TAILORING[CONTEXT_SETTINGS[0]];

  const summaryPayload = useMemo(
    () => ({
      contextSetting: userProfile.contextSetting,
      completedScenarios: report.completedScenarios,
      totalScenarios: report.totalScenarios,
      initialConfidence: report.confidence.initialConfidence,
      averageScenarioConfidence: report.confidence.averageScenarioConfidence,
      endConfidence,
      initialConcerns: userProfile.initialConcerns,
      identifiedBarriers: report.barriers.identifiedBarriers.map(entry => ({
        barrier: entry.barrier,
        guidanceTip: entry.guidance.brcGuidanceSolution
      })),
      bystanderInfluenceResponse: report.barriers.bystanderInfluenceResponse || null,
      scenarios: report.skillResults.map(s => ({
        skillLabel: s.skillLabel,
        settingLabel: s.settingLabel,
        answeredBoth: s.answeredBoth,
        recognitionAligned: s.recognitionAligned,
        responseAligned: s.responseAligned,
        confidence: s.confidence,
        keySignsSummary: s.keySignsSummary,
        keyActionSummary: s.keyActionSummary,
        whenToCall999: s.whenToCall999
      }))
    }),
    [report, userProfile, endConfidence]
  );

  const payloadSignature = useMemo(
    () => JSON.stringify(summaryPayload),
    [summaryPayload]
  );
  const baseSignature = useMemo(
    () =>
      JSON.stringify({
        ...summaryPayload,
        endConfidence: null
      }),
    [summaryPayload]
  );

  const abortRef = useRef<AbortController | null>(null);

  const fetchAiSummary = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(summaryPayload),
        signal: controller.signal
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to create your summary right now.'
        );
      }

      if (!controller.signal.aborted) {
        setAiSummary(data as AiSummaryResult);
        setSummaryFetchedSignature(payloadSignature);
        setAiLoading(false);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!controller.signal.aborted) {
        setAiError(
          err instanceof Error
            ? err.message
            : 'Unable to create your summary right now.'
        );
        setAiLoading(false);
      }
    }
  }, [summaryPayload, payloadSignature]);

  // Fetch AI summary automatically when summary inputs (excluding live endConfidence edits) change
  useEffect(() => {
    fetchAiSummary();
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseSignature]);

  // Scroll cleanly to top on Results entry
  useEffect(() => {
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
  }, []);

  const toggleSkillDetails = (id: string) => {
    setExpandedSkills(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const hasUpdatedEndConfidence =
    Boolean(aiSummary) &&
    !aiLoading &&
    summaryFetchedSignature !== '' &&
    summaryFetchedSignature !== payloadSignature;

  const shareText = `I just explored my Everyday First Aid preparedness using Ready, set, prepare: First Aid from the British Red Cross. Find out how confident you feel stepping in to help: ${ONWARD_SHARE_URL}`;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(ONWARD_SHARE_URL).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  const handleSocialClick = (platformName: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setSocialToast(`Message copied to clipboard. Paste it into your ${platformName} post.`);
      setTimeout(() => setSocialToast(null), 4000);
    }
  };

  const getConfidenceLabel = (val: number | null) => {
    if (val === null) return 'Not answered yet';
    const rounded = Math.round(val) as ConfidenceRating;
    const match = CONFIDENCE_SCALE.find(c => c.value === rounded);
    return match ? `${val} out of 5 — ${match.label}` : `${val} out of 5`;
  };

  const hasKnowledgeConfidenceGap =
    report.strengths.length > 0 &&
    ((report.confidence.averageScenarioConfidence !== null &&
      report.confidence.averageScenarioConfidence < 3) ||
      (endConfidence !== null && endConfidence <= 2));

  return (
    <div className="flex flex-col pb-28 max-w-md mx-auto px-4 pt-2 text-[#1d1a1c]">
      {/* Top Header Title */}
      <div className="flex items-center justify-between mb-4">
        <span className="font-display font-extrabold text-sm text-[#1d1a1c] tracking-tight flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-[#d0011b]" />
          Your everyday first aid summary
        </span>
        <span className="text-xs font-black text-[#1d1a1c] bg-white px-3 py-1.5 rounded-lg border border-[#d7d8d7] shadow-2xs tabular-nums">
          {report.completedScenarios} of {report.totalScenarios} situations
        </span>
      </div>

      {/* 1. HERO SUMMARY CARD (WARM REFLECTION — NOT A TEST) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-3xl border-2 border-[#d7d8d7] border-t-4 border-t-[#ee2a24] p-5 sm:p-6 shadow-xs mb-5 text-center relative overflow-hidden"
      >
        {/* Trophy Graphic */}
        <div className="flex items-center justify-center mb-3">
          <img
            src="/assets/aistudio/BRC-2026-B314_UK_resilience_tracker_resources_WIP_trophy_d2768cad.jpg"
            alt="Celebration trophy icon for completing Ready, set, prepare: First Aid"
            className="w-24 h-auto sm:w-28 object-contain"
          />
        </div>

        <div className="flex items-center justify-center gap-2 mb-1.5">
          <Sprout className="w-5 h-5 text-[#046b2e] shrink-0" />
          <h1 className="font-display font-black text-lg sm:text-xl text-[#1d1a1c] leading-tight">
            You’ve explored everyday first aid
          </h1>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-[#1d1a1c] max-w-sm mx-auto leading-relaxed mb-4">
          This isn’t a test and there’s no pass or fail. Below is a simple, everyday recap of what to look out for, what to do first, and how you felt about stepping in.
        </p>

        {/* Supportive Non-Competence Notice */}
        <GuidanceCallout>
          <h2 className="font-display font-black text-sm text-[#1d1a1c] leading-tight">
            A gentle starting point
          </h2>
          <p className="text-xs text-[#1d1a1c] font-semibold leading-relaxed mt-1">
            Every situation you look through helps you feel a little calmer and clearer about what to do if someone near you needs help.
          </p>
        </GuidanceCallout>

        <div className="mt-3 pt-3 border-t-2 border-[#f6f6f6] flex items-center justify-center gap-2 text-xs text-[#1d1a1c] font-bold flex-wrap">
          <span>
            How you completed this: <strong className="font-black">{userProfile.contextSetting}</strong>
          </span>
          <span>·</span>
          <span>
            Situations looked at: <strong className="font-black tabular-nums">{report.completedScenarios} of {report.totalScenarios}</strong>
          </span>
        </div>
      </motion.div>

      {/* 2. PERSONALISED AI SUMMARY */}
      <div className="bg-white rounded-3xl border-2 border-[#d7d8d7] p-5 shadow-xs mb-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-black text-sm sm:text-base text-[#1d1a1c]">
                Your tailored summary
              </h3>
              <span className="px-2 py-0.5 rounded-md bg-[#f1f7f8] border border-[#d4e2e5] text-[10px] font-black text-[#287286]">
                {tailoring.shortBadge}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-[#525052] mt-0.5">
              Generated from your responses using British Red Cross Everyday First Aid guidance
            </p>
          </div>
          <button
            type="button"
            onClick={fetchAiSummary}
            disabled={aiLoading}
            className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#f6f6f6] hover:bg-white border border-[#d7d8d7] hover:border-[#287286] text-[11px] font-black text-[#1d1a1c] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287286]"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#287286] ${aiLoading ? 'animate-spin' : ''}`} />
            <span>{aiLoading ? 'Updating' : 'Refresh'}</span>
          </button>
        </div>

        {aiLoading && (
          <div className="space-y-2.5 py-2" aria-live="polite" aria-busy="true">
            <div className="h-4 w-3/4 rounded-md bg-[#f6f6f6] animate-pulse" />
            <div className="h-3 w-full rounded-md bg-[#f6f6f6] animate-pulse" />
            <div className="h-3 w-5/6 rounded-md bg-[#f6f6f6] animate-pulse" />
            <div className="h-16 w-full rounded-xl bg-[#f6f6f6] animate-pulse mt-2" />
            <p className="text-[11px] font-bold text-[#525052]">
              Putting together your tailored everyday summary...
            </p>
          </div>
        )}

        {!aiLoading && aiError && (
          <div className="p-3.5 rounded-2xl bg-[#fdf3f2] border border-[#e95351]/50 text-xs text-[#1d1a1c] space-y-2.5" role="alert">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#d0011b] shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-[#1d1a1c]">Summary could not load just now</p>
                <p className="font-semibold text-[#1d1a1c] mt-0.5 leading-relaxed">{aiError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchAiSummary}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#d0011b] hover:bg-[#9d1f21] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try again</span>
            </button>
          </div>
        )}

        {!aiLoading && !aiError && aiSummary && (
          <div className="space-y-3 text-xs text-[#1d1a1c]">
            <div className="p-3.5 rounded-2xl bg-[#eef6f0] border border-[#bfd9c5]">
              <p className="font-display font-black text-sm text-[#046b2e] leading-snug mb-1">
                {aiSummary.headline}
              </p>
              <p className="font-semibold text-[#1d1a1c] leading-relaxed">
                {aiSummary.overallReflection}
              </p>
            </div>

            {aiSummary.keyNextFocus && aiSummary.keyNextFocus.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#f6f6f6] border border-[#d7d8d7]">
                <p className="font-black text-[#1d1a1c] mb-2">
                  Key things to keep in mind
                </p>
                <ul className="space-y-1.5">
                  {aiSummary.keyNextFocus.map((point, idx) => (
                    <li
                      key={`${idx}-${point.slice(0, 20)}`}
                      className="flex items-start gap-2 font-semibold text-[#1d1a1c] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#046b2e] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-3 rounded-2xl bg-[#fef9e7] border border-[#f0d075] text-[#1d1a1c]">
              <span className="block text-[11px] font-black text-[#1d1a1c] mb-0.5">
                Stepping forward with confidence
              </span>
              <p className="font-semibold leading-relaxed text-[#1d1a1c]">
                {aiSummary.steppingInTip}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#f1f7f8] border border-[#d4e2e5]">
              <span className="block text-[11px] font-black text-[#287286] mb-0.5">
                Next step for you ({tailoring.shortBadge})
              </span>
              <p className="font-semibold text-[#1d1a1c] leading-relaxed">
                {aiSummary.contextAction}
              </p>
            </div>

            {hasUpdatedEndConfidence && (
              <button
                type="button"
                onClick={fetchAiSummary}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#f1f7f8] hover:bg-[#e5f0f2] border border-[#287286] text-xs font-black text-[#287286] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Update summary with your latest confidence rating</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 3. CONFIDENCE TO ACT (RIGHT AFTER THE SUMMARY) */}
      <div className="bg-white rounded-3xl border border-[#d7d8d7] p-5 shadow-xs mb-5">
        <div className="flex items-center justify-between mb-3 gap-2">
          <h3 className="font-display font-black text-sm text-[#1d1a1c]">
            Confidence to act
          </h3>
          <Sparkles className="w-4 h-4 text-[#287286]" />
        </div>

        <p className="text-xs text-[#1d1a1c] font-semibold leading-relaxed mb-3">
          Knowing what to do is one part of helping. Feeling ready to step forward is another, so we look at your confidence on its own.
        </p>

        <div className="space-y-2.5 mb-4">
          <div className="p-3 rounded-2xl bg-[#f6f6f6] border border-[#d7d8d7] flex items-center justify-between gap-3 text-xs">
            <span className="font-bold text-[#1d1a1c]">Before you started</span>
            <span className="font-black text-[#1d1a1c] text-right tabular-nums">
              {getConfidenceLabel(report.confidence.initialConfidence)}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[#f6f6f6] border border-[#d7d8d7] flex items-center justify-between gap-3 text-xs">
            <span className="font-bold text-[#1d1a1c]">
              {report.confidence.answeredConfidenceCount > 0
                ? `Across ${report.confidence.answeredConfidenceCount} of ${report.totalScenarios} situations`
                : 'Across the three situations'}
            </span>
            <span className="font-black text-[#1d1a1c] text-right tabular-nums">
              {getConfidenceLabel(report.confidence.averageScenarioConfidence)}
            </span>
          </div>
        </div>

        {/* Optional End-of-Experience Confidence Check */}
        <div className="p-3.5 rounded-2xl bg-[#f1f7f8] border border-[#d4e2e5] mb-4">
          <p className="text-xs font-black text-[#1d1a1c] mb-1">
            How confident do you feel now?
          </p>
          <p className="text-[11px] font-semibold text-[#525052] mb-2.5">
            Now you’ve looked through these everyday situations, choose a number from one to five:
          </p>
          <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="End of checker confidence rating">
            {CONFIDENCE_SCALE.map(level => {
              const isSelected = endConfidence === level.value;
              return (
                <button
                  key={level.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${level.value} - ${level.label}`}
                  onClick={() => onSetEndConfidence(level.value)}
                  className={`min-h-[44px] py-2 px-1 rounded-xl border-2 text-xs font-black flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287286] ${
                    isSelected
                      ? 'bg-[#287286] border-[#287286] text-white'
                      : 'bg-white border-[#d7d8d7] hover:border-[#287286] text-[#1d1a1c]'
                  }`}
                >
                  <span className="tabular-nums">{level.shortLabel}</span>
                </button>
              );
            })}
          </div>
          {endConfidence && (
            <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-black text-[#287286]">
                How you feel now: {getConfidenceLabel(endConfidence)}
              </p>
              {hasUpdatedEndConfidence && (
                <button
                  type="button"
                  onClick={fetchAiSummary}
                  className="text-[11px] font-black text-[#287286] underline underline-offset-2 cursor-pointer"
                >
                  Update AI summary
                </button>
              )}
            </div>
          )}
        </div>

        {hasKnowledgeConfidenceGap && (
          <GuidanceCallout className="mb-4">
            You already spotted lots of the right steps, even if you felt unsure about stepping in. Remember: {CONFIDENCE_PHRASES[2]} {CONFIDENCE_PHRASES[1]}
          </GuidanceCallout>
        )}

        {report.confidence.lowConfidenceSkills.length > 0 && (
          <div className="mb-1">
            <p className="text-xs font-black text-[#1d1a1c] mb-1.5">
              Situations where you felt less sure (one or two out of five):
            </p>
            <ul className="space-y-1 text-xs font-semibold text-[#1d1a1c]">
              {report.confidence.lowConfidenceSkills.map(s => (
                <li key={s.scenarioId} className="flex items-start gap-2">
                  <span className="font-black text-[#d0011b] shrink-0" aria-hidden="true">
                    -
                  </span>
                  <span>
                    {s.skillLabel} ({s.settingLabel}) — {s.confidence} out of 5
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 4. SITUATIONS AS COLLAPSED DROPDOWNS */}
      <div className="bg-white rounded-3xl border border-[#d7d8d7] p-5 shadow-xs mb-5">
        <div className="mb-3">
          <h3 className="font-display font-black text-sm text-[#1d1a1c]">
            Review each situation
          </h3>
          <p className="text-xs font-semibold text-[#525052] leading-relaxed mt-0.5">
            Select any situation below to open the key signs, first step, and 999 reminder.
          </p>
        </div>

        <div className="space-y-2">
          {report.skillResults.map((item, idx) => {
            const isOpen = Boolean(expandedSkills[item.scenarioId]);
            const bothMatched =
              item.answeredBoth && item.recognitionAligned && item.responseAligned;
            const statusLabel = !item.answeredBoth
              ? 'Not looked at yet'
              : bothMatched
              ? 'Spotted both steps'
              : 'Handy reminder';
            const statusClasses = !item.answeredBoth
              ? 'bg-white border-[#d7d8d7] text-[#525052]'
              : bothMatched
              ? 'bg-[#eef6f0] border-[#bfd9c5] text-[#046b2e]'
              : 'bg-[#fdf3f2] border-[#f2bec3] text-[#d0011b]';

            return (
              <div
                key={item.scenarioId}
                className="rounded-2xl border border-[#d7d8d7] bg-[#f6f6f6] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSkillDetails(item.scenarioId)}
                  className="w-full min-h-[52px] px-3.5 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#287286]"
                  aria-expanded={isOpen}
                >
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-bold text-[#525052]">
                      Situation {idx + 1} · {item.settingLabel}
                    </span>
                    <span className="block text-xs font-black text-[#1d1a1c] leading-snug">
                      {item.skillLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-black ${statusClasses}`}
                    >
                      {bothMatched && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                      <span>{statusLabel}</span>
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#1d1a1c]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#1d1a1c]" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[#d7d8d7] bg-white space-y-2 text-xs text-[#1d1a1c]">
                    <div className="p-2.5 rounded-xl bg-[#f6f6f6] border-l-4 border-l-[#046b2e]">
                      <span className="block text-[11px] font-black text-[#046b2e] mb-0.5">
                        What to spot
                      </span>
                      <p className="font-semibold leading-relaxed">{item.keySignsSummary}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#f6f6f6] border-l-4 border-l-[#d0011b]">
                      <span className="block text-[11px] font-black text-[#d0011b] mb-0.5">
                        What to do first
                      </span>
                      <p className="font-semibold leading-relaxed">{item.keyActionSummary}</p>
                    </div>

                    <p className="font-semibold leading-relaxed pt-0.5">
                      <strong className="font-black">When to call 999: </strong>
                      {item.whenToCall999}
                    </p>

                    <p className="font-semibold leading-relaxed">
                      <strong className="font-black">Using everyday items: </strong>
                      {item.everydayItemsTip}
                    </p>

                    {item.practiceVideo && (
                      <a
                        href={item.practiceVideo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full min-h-[44px] items-center justify-between gap-2.5 rounded-xl border border-[#d7d8d7] bg-[#f6f6f6] hover:bg-white hover:border-[#d0011b] px-3 py-2 text-xs font-black text-[#1d1a1c] hover:text-[#d0011b] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
                      >
                        <span className="flex items-start gap-2 min-w-0 text-left">
                          <PlayCircle className="w-4 h-4 shrink-0 text-[#d0011b] mt-0.5" />
                          <span className="leading-snug">{item.practiceVideo.title}</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#525052]" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. BYSTANDER EFFECT AND WHAT CAN HOLD YOU BACK */}
      <div className="bg-white rounded-3xl border border-[#d7d8d7] p-5 shadow-xs mb-5">
        <div className="flex items-center justify-between mb-3 gap-2">
          <h3 className="font-display font-black text-sm text-[#1d1a1c]">
            What can hold you back and the bystander effect
          </h3>
          <Users className="w-4 h-4 text-[#a66500]" />
        </div>

        <p className="text-xs text-[#1d1a1c] font-semibold leading-relaxed mb-3">
          {report.barriers.bystanderKeyTakeaway}
        </p>

        {/* Bystander Effect Video Signpost */}
        <a
          href={BYSTANDER_EFFECT_VIDEO.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 p-3.5 min-h-[52px] rounded-2xl border border-[#d7d8d7] bg-[#f6f6f6] hover:bg-white hover:border-[#d0011b] transition-all group cursor-pointer mb-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <PlayCircle className="w-4 h-4 text-[#d0011b] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="inline-block px-2 py-0.5 rounded-md bg-white border border-[#e95351]/45 text-[10px] font-black text-[#d0011b] mb-1">
                {BYSTANDER_EFFECT_VIDEO.sourceLabel}
              </span>
              <span className="block text-xs font-black text-[#1d1a1c] group-hover:text-[#d0011b] leading-snug">
                {BYSTANDER_EFFECT_VIDEO.title}
              </span>
              <span className="block text-[11px] font-medium text-[#525052] leading-snug mt-0.5">
                {BYSTANDER_EFFECT_VIDEO.description}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#d0011b] group-hover:bg-[#9d1f21] text-white text-[11px] font-black shrink-0 transition-colors">
            <span>{BYSTANDER_EFFECT_VIDEO.actionLabel}</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </span>
        </a>

        {report.barriers.bystanderInfluenceResponse && (
          <div className="p-3 rounded-2xl bg-[#fef9e7] border border-[#f0d075] text-xs font-bold text-[#1d1a1c] mb-3">
            <span className="block text-[11px] font-black text-[#1d1a1c] mb-0.5">
              What you shared about stepping in around others
            </span>
            You said: "{report.barriers.bystanderInfluenceResponse}". Seeing just one person pause often breaks the bystander effect so others join in too.
          </div>
        )}

        {report.barriers.identifiedBarriers.length > 0 ? (
          <div className="space-y-2.5">
            <p className="text-xs font-black text-[#1d1a1c]">
              Things you noted might hold you back, and British Red Cross tips to help:
            </p>
            {report.barriers.identifiedBarriers.map(entry => (
              <GuidanceCallout key={entry.barrier}>
                <p className="font-black text-[#1d1a1c] mb-0.5">{entry.barrier}</p>
                <p className="font-semibold text-[#1d1a1c] leading-relaxed">
                  {entry.guidance.brcGuidanceSolution}
                </p>
              </GuidanceCallout>
            ))}
          </div>
        ) : (
          <GuidanceCallout>
            You didn’t highlight anything holding you back. Even so, keeping simple words like "{CONFIDENCE_PHRASES[0]}" and "{CONFIDENCE_PHRASES[3]}" in mind makes stepping in easier.
          </GuidanceCallout>
        )}
      </div>

      {/* 6. TAILORED ACTION & FACILITATION CHECKLIST FOR SELECTED CONTEXT */}
      <div className="bg-white rounded-3xl border border-[#d7d8d7] border-l-4 border-l-[#287286] p-5 shadow-xs mb-5">
        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
          <h3 className="font-display font-black text-sm text-[#1d1a1c]">
            {tailoring.resultsHeading}
          </h3>
          <span className="px-2.5 py-0.5 rounded-md bg-[#f1f7f8] border border-[#d4e2e5] text-[11px] font-black text-[#287286]">
            {tailoring.shortBadge}
          </span>
        </div>

        <p className="text-xs text-[#1d1a1c] font-semibold leading-relaxed mb-3">
          {tailoring.resultsSummary}
        </p>

        <ul className="space-y-2">
          {tailoring.resultsBullets.map(bullet => (
            <li
              key={bullet}
              className="flex items-start gap-2 text-xs font-semibold text-[#1d1a1c] leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 text-[#287286] shrink-0 mt-0.5" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>


      {/* 5. PERSONALISED LEARNING NEXT STEPS */}
      <div className="bg-white rounded-3xl border border-[#d7d8d7] p-5 shadow-xs mb-5">
        <div className="mb-3.5">
          {/* Logo Lockup on Clarity White with European First Aid logo in opposite corner */}
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#f6f6f6] bg-white">
            <img
              src="/assets/aistudio/image_f99f54f6.png"
              alt="British Red Cross"
              className="h-7 sm:h-8 w-auto object-contain"
            />
            <div
              className="flex flex-col items-center shrink-0"
              aria-label="European first aid symbol"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-[#046b2e] flex items-center justify-center rounded-xs">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
                  <path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z" />
                </svg>
              </div>
              <span className="text-[9px] font-black text-[#046b2e] leading-none mt-0.5">
                First aid
              </span>
            </div>
          </div>

          <h3 className="font-display font-black text-base text-[#1d1a1c] mb-2">
            Keep learning at your own pace
          </h3>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded-md bg-[#fdf3f2] text-[#9d1f21] font-black text-[11px] border border-[#e95351]/50 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#d0011b] fill-[#d0011b]" />
              Official British Red Cross guidance
            </span>
          </div>

          <p className="text-xs text-[#1d1a1c] font-semibold leading-snug">
            Watch short videos and save free apps from the British Red Cross whenever you want a quick refresher:
          </p>
        </div>

        <div className="space-y-3">
          {/* Practice video link for each scenario skill */}
          <div className="pt-1">
            <p className="text-xs font-black text-[#1d1a1c] mb-2">
              Watch how to help in each situation
            </p>
            <div className="space-y-2">
              {report.skillResults.map((skill, idx) =>
                skill.practiceVideo ? (
                  <a
                    key={skill.scenarioId}
                    href={skill.practiceVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 p-3.5 min-h-[52px] rounded-2xl border border-[#d7d8d7] bg-[#f6f6f6] hover:bg-white hover:border-[#d0011b] transition-all group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <PlayCircle className="w-4 h-4 text-[#d0011b] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold text-[#525052]">
                          Situation {idx + 1}: {skill.skillLabel}
                        </span>
                        <span className="block text-xs font-black text-[#1d1a1c] group-hover:text-[#d0011b] leading-snug mt-0.5">
                          {skill.practiceVideo.title}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#d0011b] group-hover:bg-[#9d1f21] text-white text-[11px] font-black shrink-0 transition-colors">
                      <span>Watch</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </span>
                  </a>
                ) : null
              )}
            </div>
          </div>

          {report.recommendedResources.map(res => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-2.5 p-4 min-h-[64px] rounded-2xl border border-[#d7d8d7] bg-[#f6f6f6] hover:bg-white hover:border-[#d0011b] transition-all group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
            >
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-white border border-[#d7d8d7] text-[11px] font-black text-[#9d1f21] mb-1">
                  {res.tag}
                </span>
                <h4 className="text-xs font-black text-[#1d1a1c] group-hover:text-[#d0011b] transition-colors leading-tight">
                  {res.title}
                </h4>
                <p className="text-xs text-[#1d1a1c] font-medium mt-1 leading-snug">
                  {res.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#d0011b] group-hover:bg-[#9d1f21] text-white text-xs font-black transition-colors">
                  <span>{res.actionLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </span>
                <ChevronRight className="w-4 h-4 text-[#d0011b] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* 6. HELP OTHERS GET PREPARED */}
      <div className="bg-white rounded-3xl border border-[#d7d8d7] p-5 shadow-xs mb-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="font-display font-black text-sm text-[#1d1a1c]">
            Help others feel ready
          </h3>
          <Share2 className="w-4 h-4 text-[#525052]" />
        </div>

        <h4 className="font-display font-black text-base text-[#1d1a1c] leading-snug mb-1">
          Small actions. Stronger communities.
        </h4>
        <p className="text-xs text-[#1d1a1c] font-semibold mb-4 leading-relaxed">
          Share British Red Cross first aid learning with friends, family or colleagues so more people feel able to step in and help.
        </p>

        <div className="grid grid-cols-5 gap-2 sm:gap-3 mb-4">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleSocialClick('WhatsApp')}
            className="flex flex-col items-center group cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#046b2e] rounded-xl"
            aria-label="Share on WhatsApp"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.742.949 3.71 1.449 5.711 1.45h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 00-3.48-8.413z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-[#1d1a1c] mt-1.5 leading-tight">WhatsApp</span>
          </a>

          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ONWARD_SHARE_URL)}&quote=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleSocialClick('Facebook')}
            className="flex flex-col items-center group cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2] rounded-xl"
            aria-label="Share on Facebook"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#1877F2] hover:bg-[#1565cc] flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-[#1d1a1c] mt-1.5 leading-tight">Facebook</span>
          </a>

          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleSocialClick('X')}
            className="flex flex-col items-center group cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-xl"
            aria-label="Share on X"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#1d1a1c] hover:bg-black flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-[#1d1a1c] mt-1.5 leading-tight">X</span>
          </a>

          <a
            href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleSocialClick('LinkedIn')}
            className="flex flex-col items-center group cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2] rounded-xl"
            aria-label="Share on LinkedIn"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#0A66C2] hover:bg-[#084e96] flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-[#1d1a1c] mt-1.5 leading-tight">LinkedIn</span>
          </a>

          <a
            href={`mailto:?subject=${encodeURIComponent('Explore everyday first aid with the British Red Cross')}&body=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleSocialClick('Email')}
            className="flex flex-col items-center group cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#374151] rounded-xl"
            aria-label="Share via email"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#525052] hover:bg-[#3e3c3e] flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-white stroke-2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-[#1d1a1c] mt-1.5 leading-tight">Email</span>
          </a>
        </div>

        {socialToast && (
          <div className="mb-3 p-3 bg-[#f6f6f6] border border-[#d7d8d7] rounded-xl text-xs font-black text-[#1d1a1c] flex items-center justify-center gap-1.5" role="status">
            <Check className="w-4 h-4 text-[#046b2e] stroke-[3px]" />
            <span>{socialToast}</span>
          </div>
        )}

        <button
          onClick={handleCopyLink}
          className="w-full min-h-[48px] py-3.5 px-4 bg-[#f6f6f6] hover:bg-[#ebebeb] border border-[#d7d8d7] text-[#1d1a1c] font-black text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1a1c]"
          type="button"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-[#046b2e] stroke-[3px]" />
              <span className="text-[#1d1a1c]">Resource link copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-[#1d1a1c]" />
              <span>Copy British Red Cross first aid apps link</span>
            </>
          )}
        </button>
      </div>

      {/* 7. USER TESTING SURVEY */}
      <div className="bg-[#fdf3f2] rounded-3xl border border-[#e95351]/45 p-5 shadow-xs mb-5">
        <div className="flex items-center gap-2 mb-1">
          <Heart className="w-4 h-4 text-[#d0011b] fill-[#d0011b]" />
          <h3 className="font-display font-black text-xs text-[#1d1a1c]">
            Help improve community preparedness
          </h3>
        </div>
        <p className="text-xs text-[#1d1a1c] font-semibold mb-4 leading-relaxed">
          Your feedback directly helps the British Red Cross refine practical, reassuring first aid resilience tools for adults across the UK.
        </p>

        <a
          href="https://forms.cloud.microsoft/e/M2BG66Kzr6"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[48px] py-3.5 px-4 bg-[#d0011b] hover:bg-[#9d1f21] text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#d0011b]"
        >
          <span>Complete user testing survey</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* 8. RESET / TRY AGAIN BUTTON */}
      <div className="mt-2 mb-6">
        <button
          onClick={onRestart}
          className="w-full min-h-[52px] py-4 px-4 bg-white hover:bg-[#f6f6f6] border-2 border-[#525052] hover:border-[#1d1a1c] text-[#1d1a1c] font-black text-sm sm:text-base rounded-2xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
          type="button"
        >
          <RotateCcw className="w-4 h-4 text-[#1d1a1c]" />
          <span>Start a new check</span>
        </button>
      </div>

      {/* 9. BRITISH RED CROSS ENDLINE LOCKUP */}
      <div className="flex justify-center pb-2">
        <div className="inline-block bg-white px-5 py-3 rounded-2xl border border-[#d7d8d7] shadow-2xs text-left">
          <span className="block font-display font-black text-sm text-[#1d1a1c] leading-tight">
            Here for
          </span>
          <span className="relative inline-block font-display font-black text-sm text-[#1d1a1c] leading-tight">
            humanity
            <span
              aria-hidden="true"
              className="block h-[3px] bg-[#ee2a24] -rotate-[0.8deg] mt-0.5 rounded-xs"
            />
          </span>
        </div>
      </div>
    </div>
  );
};
