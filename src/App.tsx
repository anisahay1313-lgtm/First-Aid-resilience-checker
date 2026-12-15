/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Page1Profile } from './components/Page1Profile';
import { ScenarioSection } from './components/ScenarioSection';
import { ResultsView } from './components/ResultsView';
import { ShareModal } from './components/ShareModal';
import {
  ConfidenceRating,
  ResponsesMap,
  ScenarioResponse,
  UserProfile
} from './types';
import {
  APPROVED_SCENARIOS,
  CONTEXT_SETTINGS,
  buildCheckerReport,
  getAnsweredCount
} from './data';

export type AppStep = 'profile' | 'scenario' | 'results';

export default function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>('profile');
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState<number>(0);
  const [isShareOpen, setIsShareOpen] = useState<boolean>(false);

  const [userProfile, setUserProfile] = useState<UserProfile>({
    contextSetting: CONTEXT_SETTINGS[0],
    initialConfidence: null,
    initialConcerns: []
  });

  const [responses, setResponses] = useState<ResponsesMap>({});
  const [endConfidence, setEndConfidence] = useState<ConfidenceRating | null>(null);

  const report = buildCheckerReport(userProfile, responses, endConfidence);
  const answeredCount = getAnsweredCount(responses);

  // Strict scroll-to-top on every step transition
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
  }, [currentStep]);

  const handleUpdateResponse = (
    scenarioId: string,
    patch: Partial<ScenarioResponse>
  ) => {
    setResponses(prev => ({
      ...prev,
      [scenarioId]: {
        ...(prev[scenarioId] || {}),
        ...patch
      }
    }));
  };

  const handleRestart = () => {
    setResponses({});
    setEndConfidence(null);
    setCurrentScenarioIndex(0);
    setUserProfile({
      contextSetting: CONTEXT_SETTINGS[0],
      initialConfidence: null,
      initialConcerns: []
    });
    handleNavigate('profile');
  };

  const handleNavigate = (step: AppStep) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
    setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 25);
  };

  const stepsList: { key: AppStep; label: string }[] = [
    { key: 'profile', label: 'Profile' },
    { key: 'scenario', label: 'Everyday scenarios' },
    { key: 'results', label: 'Your summary' }
  ];

  return (
    <div className="min-h-screen bg-[#f6f6f6] text-[#1d1a1c] flex flex-col font-sans selection:bg-[#ee2a24] selection:text-white">
      {/* British Red Cross Header */}
      <Header onNavigateHome={() => handleNavigate('profile')} />

      {/* Top Dashboard Navigation Bar */}
      <nav
        aria-label="Checker steps"
        className="bg-white border-b-2 border-[#d7d8d7] sticky top-[65px] z-30 shadow-2xs"
      >
        <div className="max-w-md mx-auto px-3 py-1.5 flex items-center justify-between gap-2">
          {/* Horizontal Tabs: Profile, Everyday scenarios, Results */}
          <div className="flex items-center gap-1 flex-1 bg-[#f6f6f6] p-1 rounded-xl border border-[#e5e5e5]">
            {stepsList.map(step => {
              const isActive = step.key === currentStep;
              const isScenarioTab = step.key === 'scenario';

              return (
                <button
                  key={step.key}
                  onClick={() => handleNavigate(step.key)}
                  className={`${
                    isScenarioTab ? 'flex-[1.5]' : 'flex-1'
                  } min-h-[44px] py-1.5 px-2 rounded-lg text-center text-xs leading-tight font-black transition-all cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b] ${
                    isActive
                      ? 'bg-[#d0011b] text-white shadow-xs'
                      : 'text-[#1d1a1c] hover:text-black hover:bg-white'
                  }`}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                >
                  {step.label}
                </button>
              );
            })}
          </div>

          {/* Quick Progress Indicator */}
          <div className="flex items-center gap-1.5 pl-1 shrink-0">
            <span className="text-[11px] font-black text-[#1d1a1c]">
              Checked
            </span>
            <span
              className={`text-xs font-black px-2.5 py-1.5 rounded-lg border tabular-nums ${
                answeredCount === APPROVED_SCENARIOS.length
                  ? 'text-[#046b2e] bg-[#eef6f0] border-[#046b2e]/45'
                  : 'text-[#1d1a1c] bg-[#f6f6f6] border-[#d7d8d7]'
              }`}
            >
              {answeredCount}/{APPROVED_SCENARIOS.length}
            </span>
          </div>
        </div>
      </nav>

      {/* Main View Area */}
      <main className="flex-1 w-full max-w-md mx-auto pt-2">
        {currentStep === 'profile' && (
          <Page1Profile
            userProfile={userProfile}
            onChangeUserProfile={setUserProfile}
            onStartChecker={() => {
              setCurrentScenarioIndex(0);
              handleNavigate('scenario');
            }}
          />
        )}

        {currentStep === 'scenario' && (
          <ScenarioSection
            scenarioIndex={currentScenarioIndex}
            scenarios={APPROVED_SCENARIOS}
            responses={responses}
            contextSetting={userProfile.contextSetting}
            onUpdateResponse={handleUpdateResponse}
            onSelectScenario={idx => {
              setCurrentScenarioIndex(idx);
              handleNavigate('scenario');
            }}
            onPrev={() => {
              if (currentScenarioIndex > 0) {
                setCurrentScenarioIndex(prev => prev - 1);
                handleNavigate('scenario');
              } else {
                handleNavigate('profile');
              }
            }}
            onNext={() => {
              if (currentScenarioIndex < APPROVED_SCENARIOS.length - 1) {
                setCurrentScenarioIndex(prev => prev + 1);
                handleNavigate('scenario');
              } else {
                handleNavigate('results');
              }
            }}
            onReset={handleRestart}
          />
        )}

        {currentStep === 'results' && (
          <ResultsView
            report={report}
            userProfile={userProfile}
            endConfidence={endConfidence}
            onSetEndConfidence={setEndConfidence}
            onRestart={handleRestart}
            onOpenShare={() => setIsShareOpen(true)}
          />
        )}
      </main>

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        completedScenarios={report.completedScenarios}
        totalScenarios={report.totalScenarios}
      />
    </div>
  );
}
