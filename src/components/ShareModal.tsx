/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Copy, Check, Share2, MessageCircle, Send, Mail } from 'lucide-react';
import { ONWARD_SHARE_URL } from '../data';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedScenarios: number;
  totalScenarios: number;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  completedScenarios,
  totalScenarios
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const shareText = `I explored ${completedScenarios} of ${totalScenarios} everyday scenarios on Ready, set, prepare: First Aid from the British Red Cross. Find practical Everyday First Aid resources here: ${ONWARD_SHARE_URL}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(ONWARD_SHARE_URL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d1a1c]/55 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border-2 border-[#d7d8d7] relative"
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-[#1d1a1c] hover:text-black w-11 h-11 flex items-center justify-center rounded-full hover:bg-[#f6f6f6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
          type="button"
          aria-label="Close modal"
        >
          <X className="w-5 h-5 text-[#1d1a1c]" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#fdf3f2] text-[#d0011b] flex items-center justify-center mb-3 border-2 border-[#e95351]/55">
          <Share2 className="w-6 h-6 text-[#d0011b]" />
        </div>

        <h3 className="font-display font-black text-xl text-[#1d1a1c] leading-tight mb-1">
          Share Ready, set, prepare: First Aid
        </h3>
        <p className="text-xs text-[#1d1a1c] font-semibold leading-relaxed mb-4">
          Encourage friends, family and neighbours to explore British Red Cross Everyday First Aid guidance and build confidence to step in.
        </p>

        <div className="p-3 bg-[#f6f6f6] border-2 border-[#d7d8d7] rounded-xl mb-4 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#1d1a1c] truncate flex-1">
            British Red Cross — First aid apps
          </span>
          <button
            onClick={handleCopy}
            className="min-h-[44px] px-3.5 py-2 bg-[#1d1a1c] hover:bg-black text-white rounded-lg text-xs font-black flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
            type="button"
          >
            {copied ? <Check className="w-3.5 h-3.5 stroke-[3px]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link copied' : 'Copy link'}</span>
          </button>
        </div>

        <div className="space-y-2.5">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] py-3 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#046b2e]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </a>

          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ONWARD_SHARE_URL)}&quote=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] py-3 px-4 bg-[#1877F2] hover:bg-[#1565cc] text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
          >
            <span>Share on Facebook</span>
          </a>

          <a
            href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] py-3 px-4 bg-[#0A66C2] hover:bg-[#084e96] text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]"
          >
            <span>Share on LinkedIn</span>
          </a>

          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] py-3 px-4 bg-[#1d1a1c] hover:bg-black text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <Send className="w-4 h-4" />
            <span>Share on X</span>
          </a>

          <a
            href={`mailto:?subject=${encodeURIComponent('Explore everyday first aid with the British Red Cross')}&body=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] py-3 px-4 bg-white hover:bg-[#f6f6f6] border-2 border-[#d7d8d7] text-[#1d1a1c] font-black text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d0011b]"
          >
            <Mail className="w-4 h-4" />
            <span>Share via email</span>
          </a>
        </div>
      </motion.div>
    </div>
  );
};
