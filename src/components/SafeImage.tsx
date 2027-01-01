import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import type { ArtworkItem } from '../types/content';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#1A1D21] text-[#D7CFC1] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-6 h-6 text-[#F2B15B]/75 mb-2" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="font-editorial text-sm tracking-wide opacity-80">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

/**
 * Hand-crafted archival inline SVG plates for secondary sketch studies
 * so every slot in Rekhachitra feels authentic and museum-grade.
 */
export const ArchivalStudyPlate: React.FC<{
  motif: NonNullable<ArtworkItem['studyMotif']>;
  title: string;
}> = ({ motif, title }) => {
  return (
    <div
      className="relative w-full h-full flex items-center justify-center bg-[#EFE6D6] text-[#2B2520] p-6 sm:p-10 select-none"
      role="img"
      aria-label={title}
    >
      <div className="w-full h-full border border-[#2B2520]/15 flex items-center justify-center p-4">
        {motif === 'motorcycle-lamp' ? (
          <svg viewBox="0 0 260 220" className="w-full h-full max-w-[240px]" fill="none">
            <path d="M24 166 Q130 156 236 168" stroke="#2B2520" strokeWidth="1.1" strokeDasharray="3 4" opacity="0.55" />
            <circle cx="96" cy="96" r="46" stroke="#2B2520" strokeWidth="1.8" />
            <circle cx="96" cy="96" r="38" stroke="#8F5D34" strokeWidth="1.1" />
            <circle cx="96" cy="96" r="24" stroke="#2B2520" strokeWidth="0.9" strokeDasharray="2 3" />
            <path d="M96 50 L96 142 M50 96 L142 96" stroke="#2B2520" strokeWidth="0.6" opacity="0.35" />
            <path d="M138 118 Q182 88 228 114 Q236 138 192 146 Q152 150 132 132 Z" stroke="#2B2520" strokeWidth="1.6" />
            <path d="M150 124 Q188 108 218 122" stroke="#8F5D34" strokeWidth="1.1" />
            <path d="M62 42 L84 62 M130 42 L108 62" stroke="#2B2520" strokeWidth="1.4" />
            <text x="180" y="135" fill="#7C472E" fontSize="14" fontFamily="serif" textAnchor="middle">ऋह</text>
          </svg>
        ) : (
          <svg viewBox="0 0 320 180" className="w-full h-full max-w-[280px]" fill="none">
            <path d="M10 140 Q72 86 130 112 T245 78 T310 126" stroke="#2B2520" strokeWidth="1.5" />
            <path d="M10 152 Q82 104 146 126 T260 96 T310 138" stroke="#2B2520" strokeWidth="1.05" opacity="0.72" />
            <path d="M10 164 Q90 120 162 142 T275 112 T310 150" stroke="#8F5D34" strokeWidth="0.95" opacity="0.68" />
            <path d="M24 102 Q108 38 196 86 T304 54" stroke="#2B2520" strokeWidth="0.8" opacity="0.45" />
            <path d="M40 76 Q142 18 228 64 T296 36" stroke="#2B2520" strokeWidth="0.65" opacity="0.3" />
            <circle cx="248" cy="40" r="11" stroke="#8F5D34" strokeWidth="1.2" />
            <line x1="20" y1="168" x2="300" y2="168" stroke="#2B2520" strokeWidth="0.7" opacity="0.35" />
          </svg>
        )}
      </div>
      <span className="absolute bottom-3 right-4 font-devanagari italic text-xs text-[#7C472E]/85">
        ऋऋ
      </span>
    </div>
  );
};
