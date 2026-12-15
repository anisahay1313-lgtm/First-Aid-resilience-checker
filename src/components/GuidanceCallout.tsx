/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Heart } from 'lucide-react';

interface GuidanceCalloutProps {
  children: React.ReactNode;
  className?: string;
}

export const GuidanceCallout: React.FC<GuidanceCalloutProps> = ({
  children,
  className = ''
}) => {
  return (
    <div
      className={`p-3.5 sm:p-4 bg-[#fdf3f2] rounded-2xl border border-[#e95351]/45 text-xs text-[#1d1a1c] flex items-start gap-3 shadow-2xs text-left ${className}`}
    >
      <div
        className="w-5 h-5 rounded-full bg-[#d0011b] text-white flex items-center justify-center shrink-0 mt-0.5"
        aria-hidden="true"
      >
        <Heart className="w-3 h-3 fill-white" />
      </div>
      <div className="text-xs leading-relaxed text-[#1d1a1c] font-semibold flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
};
