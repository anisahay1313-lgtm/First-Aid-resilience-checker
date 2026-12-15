/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, MessageSquareHeart, ExternalLink } from 'lucide-react';

interface HeaderProps {
  onNavigateHome?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigateHome }) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#d7d8d7] shadow-xs">
      {/* Top Dunant Red accent line */}
      <div className="h-1 bg-[#ee2a24] w-full" />

      <div className="max-w-md mx-auto px-4 py-2 flex items-center justify-between">
        {/* Approved British Red Cross corporate logo on Clarity White with 1x exclusion padding */}
        <button
          onClick={onNavigateHome}
          className="flex items-center text-left hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b] rounded-lg px-2 py-1.5 -ml-2 bg-white min-h-[44px] min-w-[44px]"
          type="button"
          aria-label="British Red Cross - return to profile"
        >
          <img
            src="/assets/aistudio/image_f99f54f6.png"
            alt="British Red Cross"
            className="h-8 sm:h-9 w-auto object-contain"
          />
        </button>

        {/* Right side: survey button + user avatar (WCAG AAA 44px min targets) */}
        <div className="flex items-center gap-2">
          <a
            href="https://forms.cloud.microsoft/e/M2BG66Kzr6"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-full bg-[#fdf3f2] hover:bg-[#fae4e2] border-2 border-[#d0011b] text-[#d0011b] font-black text-xs transition-colors shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
            aria-label="Give feedback on Microsoft Forms (opens in new tab)"
            title="Complete our short survey"
          >
            <MessageSquareHeart className="w-4 h-4 text-[#d0011b]" />
            <span>Survey</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#d0011b]" />
          </a>

          <div
            className="w-11 h-11 rounded-full bg-[#f6f6f6] border-2 border-[#d7d8d7] flex items-center justify-center text-[#1d1a1c]"
            title="First aid profile active"
            aria-label="First aid profile active"
          >
            <User className="w-5 h-5 text-[#1d1a1c]" />
          </div>
        </div>
      </div>
    </header>
  );
};
