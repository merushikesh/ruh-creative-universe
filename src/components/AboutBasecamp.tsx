import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import type { Dictionary } from '../data/i18n';
import { ASSETS } from '../data/publications';
import { CreatorSignature, RuhLogo } from './BrandMark';
import { SafeImage } from './SafeImage';

interface AboutViewProps {
  dict: Dictionary;
  onOpenBasecamp: () => void;
  onReturnJourney: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  dict,
  onOpenBasecamp,
  onReturnJourney,
}) => {
  return (
    <main className="min-h-screen paper-grain text-[#1C1917] pt-16">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
        <button
          type="button"
          onClick={onReturnJourney}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#575049] hover:text-[#A8553A] transition-colors mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{dict.reader.returnToJourney}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.16em] text-[#A8553A]">
              {dict.about.eyebrow}
            </p>
            <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium text-[#1C1917] leading-tight prose-text-balance">
              {dict.about.heading}
            </h1>
            <p className="mt-5 font-editorial italic text-xl text-[#4E463F] leading-relaxed">
              {dict.about.intro}
            </p>

            <div className="mt-8 space-y-5 text-[16.5px] leading-[1.82] text-[#2A241F] font-editorial">
              {dict.about.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <blockquote className="mt-10 py-6 border-t border-b border-[#1C1917]/15">
              <p className="text-xs font-medium text-[#7A6F63] mb-2">
                {dict.about.philosophyHeading}
              </p>
              <p className="font-editorial italic text-2xl text-[#1C1917] leading-relaxed">
                “{dict.about.philosophyQuote}”
              </p>
            </blockquote>

            <div className="mt-10 flex items-center gap-4">
              <CreatorSignature tone="dark" size="lg" />
              <p className="text-xs text-[#575049] max-w-sm leading-relaxed">
                {dict.about.signatureNote}
              </p>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-8">
            <div className="overflow-hidden rounded-sm bg-[#DDD4C6] aspect-[16/10]">
              <SafeImage
                src={ASSETS.motoSideCinematic}
                alt="Custom matte-charcoal cruiser motorcycle overlooking misty twilight mountains"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="pt-6 border-t border-[#1C1917]/14">
              <h2 className="font-editorial text-xl text-[#1C1917] mb-5">
                {dict.about.interestsHeading}
              </h2>
              <div className="space-y-5">
                {dict.about.interests.map((item) => (
                  <div key={item.title} className="pb-4 border-b border-[#1C1917]/10 last:border-b-0">
                    <h3 className="text-sm font-semibold text-[#1C1917]">{item.title}</h3>
                    <p className="mt-1 text-sm text-[#575049] leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenBasecamp}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1C1917] text-[#F4EDE1] text-sm font-medium hover:bg-[#36302B] transition-colors"
            >
              <span>{dict.nav.basecamp}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
};

interface BasecampViewProps {
  dict: Dictionary;
  onReturnJourney: () => void;
}

export const BasecampView: React.FC<BasecampViewProps> = ({ dict, onReturnJourney }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(dict.basecamp.errorRequired);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(dict.basecamp.errorEmail);
      return;
    }
    setError('');
    try {
      const existing = JSON.parse(localStorage.getItem('ruh_basecamp_notes') || '[]');
      existing.unshift({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('ruh_basecamp_notes', JSON.stringify(existing.slice(0, 20)));
    } catch {
      // Ignore storage quota errors
    }
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#121622] text-[#F4EDE1] pt-16">
      {/* Scenic Ladakh Twilight Header */}
      <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-[#0E1320]">
        <SafeImage
          src={ASSETS.ladakh}
          alt="Snow-dusted Himalayan mountain pass in twilight indigo"
          loading="eager"
          className="w-full h-full object-cover opacity-65"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,18,24,0.3) 0%, rgba(18,22,34,0.98) 100%)',
          }}
        />
        <div className="absolute inset-0 max-w-6xl mx-auto px-6 sm:px-8 flex flex-col justify-end pb-10">
          <button
            type="button"
            onClick={onReturnJourney}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8D0C2] hover:text-[#F2B15B] transition-colors mb-5 self-start"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.basecamp.returnJourney}</span>
          </button>
          <h1 className="font-editorial text-3xl sm:text-5xl font-normal text-[#F4EDE1] prose-text-balance">
            {dict.basecamp.heading}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#CBD2DF] max-w-2xl leading-relaxed">
            {dict.basecamp.subheading}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-16 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-14">
        <div className="lg:col-span-5 space-y-8">
          <p className="text-base text-[#D3DAE6] leading-relaxed">{dict.basecamp.body}</p>

          <div className="pt-6 border-t border-[#F4EDE1]/12 space-y-5">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-[#F2B15B]">
              {dict.basecamp.linksHeading}
            </h2>

            <div className="space-y-4 text-sm">
              <div className="pb-4 border-b border-[#F4EDE1]/10">
                <p className="text-xs text-[#9AA3B5]">{dict.basecamp.emailLinkLabel}</p>
                <a
                  href="mailto:hello@ruh.example"
                  className="mt-1 inline-flex items-center gap-2 text-[#F4EDE1] hover:text-[#F2B15B] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#F2B15B]" />
                  <span>hello@ruh.example</span>
                </a>
              </div>
              <div className="pb-4 border-b border-[#F4EDE1]/10">
                <p className="text-sm text-[#E5E9F0] font-medium">Pratilipi</p>
                <p className="mt-0.5 text-xs text-[#9AA3B5]">{dict.basecamp.pratilipiNote}</p>
              </div>
              <div>
                <p className="text-sm text-[#E5E9F0] font-medium">LinkedIn</p>
                <p className="mt-0.5 text-xs text-[#9AA3B5]">{dict.basecamp.linkedinNote}</p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex items-center gap-4">
            <RuhLogo size="footer" showLatin tone="light" />
            <span className="text-[#F4EDE1]/25">|</span>
            <CreatorSignature tone="light" size="md" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="p-7 sm:p-9 rounded-md bg-[#181D2C] border border-[#F4EDE1]/12">
            <h2 className="font-editorial text-2xl text-[#F4EDE1] mb-6">
              {dict.basecamp.formHeading}
            </h2>

            {submitted ? (
              <div className="py-8">
                <CheckCircle2 className="w-8 h-8 text-[#F2B15B] mb-4" />
                <h3 className="font-editorial text-xl text-[#F4EDE1]">
                  {dict.basecamp.sentTitle}
                </h3>
                <p className="mt-2 text-sm text-[#C4CCD9] leading-relaxed">
                  {dict.basecamp.sentBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setName('');
                    setEmail('');
                    setMessage('');
                    setSubmitted(false);
                  }}
                  className="mt-6 px-4 py-2 rounded-md border border-[#F2B15B]/55 text-xs font-medium text-[#F2B15B] hover:bg-[#F2B15B] hover:text-[#14120F] transition-colors"
                >
                  {dict.basecamp.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="bc-name" className="block text-xs font-medium text-[#CBD2DF] mb-1.5">
                    {dict.basecamp.nameLabel}
                  </label>
                  <input
                    id="bc-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={dict.basecamp.namePlaceholder}
                    className="w-full px-4 py-2.5 rounded-md bg-[#101420] border border-[#F4EDE1]/15 text-sm text-[#F4EDE1] placeholder:text-[#7E8799] focus:border-[#F2B15B] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="bc-email" className="block text-xs font-medium text-[#CBD2DF] mb-1.5">
                    {dict.basecamp.emailLabel}
                  </label>
                  <input
                    id="bc-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={dict.basecamp.emailPlaceholder}
                    className="w-full px-4 py-2.5 rounded-md bg-[#101420] border border-[#F4EDE1]/15 text-sm text-[#F4EDE1] placeholder:text-[#7E8799] focus:border-[#F2B15B] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="bc-msg" className="block text-xs font-medium text-[#CBD2DF] mb-1.5">
                    {dict.basecamp.messageLabel}
                  </label>
                  <textarea
                    id="bc-msg"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={dict.basecamp.messagePlaceholder}
                    className="w-full px-4 py-2.5 rounded-md bg-[#101420] border border-[#F4EDE1]/15 text-sm text-[#F4EDE1] placeholder:text-[#7E8799] focus:border-[#F2B15B] focus:outline-none resize-y"
                  />
                </div>

                {error && <p className="text-xs text-[#F08A6C]">{error}</p>}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#F2B15B] text-[#14120F] text-sm font-semibold hover:bg-[#f6c077] transition-colors"
                >
                  <span>{dict.basecamp.sendButton}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
