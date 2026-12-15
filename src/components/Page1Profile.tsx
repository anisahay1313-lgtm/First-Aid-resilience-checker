/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  HandHeart,
  Shield,
  Sparkles,
  Users
} from 'lucide-react';
import { GuidanceCallout } from './GuidanceCallout';
import { ConfidenceRating, UserProfile } from '../types';
import {
  CONFIDENCE_SCALE,
  CONTEXT_SETTINGS,
  CONTEXT_TAILORING,
  INITIAL_CONCERN_OPTIONS
} from '../data';
import {
  ASSESSMENT_THEMES,
  ASSESSMENT_THEME_ORDER,
  AssessmentThemeKey
} from '../theme';

interface Page1ProfileProps {
  userProfile: UserProfile;
  onChangeUserProfile: (profile: UserProfile) => void;
  onStartChecker: () => void;
}

export const Page1Profile: React.FC<Page1ProfileProps> = ({
  userProfile,
  onChangeUserProfile,
  onStartChecker
}) => {
  // Always scroll to top when Profile screen is viewed
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const handleSetConfidence = (val: ConfidenceRating) => {
    onChangeUserProfile({
      ...userProfile,
      initialConfidence: val
    });
  };

  const handleToggleConcern = (opt: string) => {
    if (opt === 'No major concerns right now') {
      onChangeUserProfile({
        ...userProfile,
        initialConcerns: []
      });
      return;
    }

    const current = userProfile.initialConcerns.filter(
      c => c !== 'No major concerns right now'
    );
    const exists = current.includes(opt);
    const updated = exists ? current.filter(c => c !== opt) : [...current, opt];

    onChangeUserProfile({
      ...userProfile,
      initialConcerns: updated
    });
  };

  const isNoConcernsSelected = userProfile.initialConcerns.length === 0;
  const tailoring =
    CONTEXT_TAILORING[userProfile.contextSetting] ||
    CONTEXT_TAILORING[CONTEXT_SETTINGS[0]];

  return (
    <div className="flex flex-col pb-24 max-w-md mx-auto px-4 pt-2 text-[#1d1a1c]">
      {/* Hero Badge */}
      <div className="flex items-center gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fdf3f2] border border-[#e95351]/65 text-[#d0011b] font-black text-xs shadow-2xs">
          <Shield className="w-3.5 h-3.5 fill-[#d0011b] text-[#d0011b]" />
          British Red Cross · Everyday first aid
        </span>
      </div>

      {/* Hero Illustration (British Red Cross First Aid Curriculum Style Guide artwork) */}
      <div className="w-full aspect-[274/182] rounded-2xl bg-white overflow-hidden mb-4 relative shadow-sm border-2 border-[#d7d8d7]">
        <img
          src="/assets/illustrations/hero_brc_curriculum.png"
          alt="British Red Cross First Aid Curriculum illustrations showing kindness and comforting someone, a first aid kit, and calling 999"
          className="w-full h-full object-cover object-center block"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-[#1d1a1c]/90 backdrop-blur-xs text-white text-xs font-black tracking-wide shadow-xs border border-white/20">
          Three everyday scenarios
        </div>
      </div>

      {/* Main Title & Introduction */}
      <div className="mb-4">
        <h1 className="font-display font-black text-2xl sm:text-3xl text-[#1d1a1c] tracking-tight leading-tight">
          Ready, set, prepare: First Aid
          <span className="block text-lg sm:text-xl font-extrabold text-[#1d1a1c] mt-1.5">
            Explore your everyday preparedness
          </span>
        </h1>

        <div className="mt-3 p-4 rounded-2xl bg-white border border-[#d7d8d7] border-t-4 border-t-[#ee2a24] shadow-2xs">
          <p className="font-black text-base text-[#1d1a1c] leading-snug">
            How prepared do you feel to help someone in a first aid emergency?
          </p>
          <p className="font-bold text-xs sm:text-[13px] text-[#1d1a1c] mt-1.5 leading-relaxed">
            This short checker will help you explore what you already know, how confident you feel and where you could build your first aid skills.
          </p>
          <p className="font-semibold text-xs text-[#525052] mt-2 pt-2 border-t border-[#e5e5e5] leading-relaxed">
            It’s an accessible self-assessment to build confidence — not a formal first aid qualification, clinical test or training course.
          </p>
        </div>
      </div>

      {/* Four Interconnected Areas Box */}
      <div className="bg-white rounded-2xl border border-[#d7d8d7] p-4 shadow-xs mb-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-md bg-[#fdf3f2] border border-[#e95351]/45 text-[#d0011b] text-[11px] font-black">
            What this explores
          </span>
          <span className="text-xs font-black text-[#1d1a1c]">
            Four steps to readiness
          </span>
        </div>

        <p className="text-xs text-[#1d1a1c] font-bold leading-relaxed mb-3">
          In real life, emergencies don’t come with labels. You’ll step through three everyday situations looking at:
        </p>

        <div className="space-y-2 mb-3">
          {ASSESSMENT_THEME_ORDER.map((themeKey: AssessmentThemeKey) => {
            const t = ASSESSMENT_THEMES[themeKey];
            const Icon =
              themeKey === 'confidence'
                ? Sparkles
                : themeKey === 'barriers'
                ? Users
                : themeKey === 'recognise'
                ? Eye
                : HandHeart;
            const questionText =
              themeKey === 'action'
                ? 'Do I understand how to respond and when to call 999?'
                : t.guidingQuestion;

            return (
              <div
                key={themeKey}
                className={`flex items-start gap-2.5 p-3 rounded-xl ${t.tintBg} border ${t.borderClass} text-xs`}
              >
                <span
                  className={`w-6 h-6 rounded-md bg-white border ${t.borderClass} flex items-center justify-center shrink-0 mt-0.5`}
                >
                  <Icon className={`w-3.5 h-3.5 ${t.accentText}`} />
                </span>
                <div>
                  <span className={`font-black ${t.accentText}`}>{t.title}:</span>
                  <span className="text-[#1d1a1c] font-semibold ml-1">
                    {questionText}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <GuidanceCallout>
          You don’t need any previous first aid training. Even calling 999 or reassuring someone calmly is helping.
        </GuidanceCallout>
      </div>

      {/* Step 1: How you're taking this checker (adapts the rest of the experience) */}
      <div className="bg-white rounded-2xl border-2 border-[#d7d8d7] p-4 shadow-xs mb-4">
        <div className="mb-2.5">
          <label
            htmlFor="checker-context-select"
            className="block text-xs font-black text-[#1d1a1c]"
          >
            How you’re taking this checker
          </label>
          <p className="text-xs text-[#1d1a1c] font-medium mt-0.5 leading-snug">
            Choose who is taking part so we can tailor the questions, reflection prompts and summary for you.
          </p>
        </div>

        <select
          id="checker-context-select"
          value={userProfile.contextSetting}
          onChange={(e) =>
            onChangeUserProfile({ ...userProfile, contextSetting: e.target.value })
          }
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border-2 border-[#d7d8d7] bg-white text-xs font-black text-[#1d1a1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
        >
          {CONTEXT_SETTINGS.map(opt => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <div className="mt-2.5 p-3 rounded-xl bg-[#f6f6f6] border border-[#d7d8d7] text-xs leading-relaxed">
          <span className="font-black text-[#1d1a1c]">
            Tailored view ({tailoring.shortBadge}):{' '}
          </span>
          <span className="font-semibold text-[#525052]">
            {tailoring.profileHint}
          </span>
        </div>
      </div>

      {/* Step 2: Initial Confidence Check (adapted to selected context) */}
      <div className="bg-white rounded-2xl border-2 border-[#d7d8d7] p-4 shadow-xs mb-4">
        <div className="mb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="block text-xs font-black text-[#1d1a1c]">
              {tailoring.initialConfidenceHeading}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#f1f7f8] border border-[#d4e2e5] text-[10px] font-black text-[#287286]">
              {tailoring.shortBadge}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-[#1d1a1c] font-bold mt-1 leading-snug">
            {tailoring.initialConfidencePrompt}
          </p>
          <p className="text-[11px] font-semibold text-[#525052] mt-1 leading-snug">
            {tailoring.initialConfidenceHelper}
          </p>
        </div>

        <div
          className="grid grid-cols-5 gap-1.5"
          role="radiogroup"
          aria-label="Initial confidence rating from 1 to 5"
        >
          {CONFIDENCE_SCALE.map((item) => {
            const isSelected = userProfile.initialConfidence === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${item.value} - ${item.label}`}
                onClick={() => handleSetConfidence(item.value)}
                className={`min-h-[44px] py-2 px-1 rounded-xl border-2 font-black text-xs flex flex-col items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287286] ${
                  isSelected
                    ? 'bg-[#287286] border-[#287286] text-white shadow-xs'
                    : 'bg-white border-[#d7d8d7] hover:border-[#287286] text-[#1d1a1c]'
                }`}
              >
                <span className="text-sm font-black tabular-nums">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] font-bold text-[#525052] mt-1.5">
          <span>1 = Not at all confident</span>
          <span>5 = Very confident</span>
        </div>

        {userProfile.initialConfidence && (
          <p className="text-xs font-black text-[#287286] mt-2">
            Selected: {userProfile.initialConfidence} —{' '}
            {CONFIDENCE_SCALE.find((c) => c.value === userProfile.initialConfidence)?.label}
          </p>
        )}
      </div>

      {/* Step 3: Biggest Concern / Barriers Checkboxes (adapted to selected context) */}
      <div className="bg-white rounded-2xl border-2 border-[#d7d8d7] p-4 shadow-xs mb-5">
        <div className="mb-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="block text-xs font-black text-[#1d1a1c]">
              {tailoring.concernsHeading}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#fef9e7] border border-[#f0d075] text-[10px] font-black text-[#1d1a1c]">
              {tailoring.shortBadge}
            </span>
          </div>
          <p className="text-xs text-[#1d1a1c] font-medium mt-1 leading-snug">
            {tailoring.concernsPrompt}
          </p>
        </div>

        <div className="space-y-2 mt-3">
          {INITIAL_CONCERN_OPTIONS.map((concern) => {
            const isNone = concern === 'No major concerns right now';
            const isSelected = isNone
              ? isNoConcernsSelected
              : userProfile.initialConcerns.includes(concern);

            return (
              <div
                key={concern}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => handleToggleConcern(concern)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    handleToggleConcern(concern);
                  }
                }}
                className={`flex items-start gap-3 p-3.5 min-h-[48px] rounded-xl border-2 bg-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b] ${
                  isSelected
                    ? isNone
                      ? 'border-[#1d1a1c] text-[#1d1a1c] font-black shadow-2xs'
                      : 'border-[#d0011b] text-[#1d1a1c] font-black shadow-2xs'
                    : 'border-[#d7d8d7] hover:border-[#1d1a1c] text-[#1d1a1c] font-medium'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    isSelected
                      ? isNone
                        ? 'bg-[#1d1a1c] border-[#1d1a1c] text-white'
                        : 'bg-[#d0011b] border-[#d0011b] text-white'
                      : 'border-[#525052] bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                </div>

                <div className="flex-1">
                  <span className="text-xs font-black leading-snug block text-[#1d1a1c]">
                    {concern}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* British Red Cross Guidance Notice */}
      <GuidanceCallout className="mb-6">
        <strong className="text-[#1d1a1c] font-black">British Red Cross guidance:</strong> All first aid signs, steps and learning links in this checker come exclusively from approved British Red Cross Everyday First Aid and official British Red Cross resources.
      </GuidanceCallout>

      {/* Continue to Part 1 Button */}
      <button
        onClick={onStartChecker}
        className="w-full min-h-[48px] py-4 px-4 bg-[#d0011b] hover:bg-[#9d1f21] text-white font-black text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#d0011b]"
        type="button"
      >
        <span>{tailoring.startButtonLabel}</span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
};
