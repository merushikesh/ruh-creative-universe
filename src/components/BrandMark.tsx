import React from 'react';

interface RuhLogoProps {
  size?: 'nav' | 'hero' | 'footer';
  showLatin?: boolean;
  tone?: 'light' | 'dark';
}

/**
 * Primary publication brand identity: ऋह (RUH).
 * Never replaced with the creator signature ऋऋ.
 */
export const RuhLogo: React.FC<RuhLogoProps> = ({
  size = 'nav',
  showLatin = false,
  tone = 'light',
}) => {
  const textColor = tone === 'light' ? 'text-[#F4EDE1]' : 'text-[#1C1917]';
  const accentLine = tone === 'light' ? 'bg-[#F2B15B]/75' : 'bg-[#A8553A]/75';
  const subColor = tone === 'light' ? 'text-[#F2B15B]' : 'text-[#8C4A32]';

  if (size === 'nav') {
    return (
      <span
        className={`font-devanagari text-2xl font-semibold leading-none tracking-[0.04em] whitespace-nowrap shrink-0 ${textColor}`}
        aria-label="ऋह — RUH"
      >
        ऋह
      </span>
    );
  }

  if (size === 'hero') {
    return (
      <div className="inline-flex flex-col items-start">
        <div className="relative inline-flex items-baseline gap-3">
          <span
            className={`font-devanagari text-6xl sm:text-7xl md:text-8xl font-semibold leading-[1.05] tracking-[0.03em] ${textColor}`}
          >
            ऋह
          </span>
          {showLatin && (
            <span className={`font-editorial text-sm sm:text-base tracking-[0.28em] font-medium ${subColor}`}>
              RUH
            </span>
          )}
        </div>
        <span className={`block h-[1px] w-16 mt-2 ${accentLine}`} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="inline-flex items-baseline gap-2.5">
      <span className={`font-devanagari text-3xl font-semibold leading-none ${textColor}`}>
        ऋह
      </span>
      {showLatin && (
        <span className={`font-editorial text-xs tracking-[0.24em] ${subColor}`}>RUH</span>
      )}
    </div>
  );
};

interface CreatorSignatureProps {
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Independent personal creator signature: ऋऋ.
 * Used for author credits, artwork margins, and the About section.
 */
export const CreatorSignature: React.FC<CreatorSignatureProps> = ({
  tone = 'dark',
  size = 'md',
}) => {
  const color = tone === 'light' ? 'text-[#F2B15B]' : 'text-[#7C472E]';
  const sizeClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-3xl' : 'text-xl';

  return (
    <span
      className={`font-devanagari italic font-medium tracking-[0.08em] leading-none select-none ${color} ${sizeClass}`}
      aria-label="Creator signature ऋऋ"
    >
      ऋऋ
    </span>
  );
};
