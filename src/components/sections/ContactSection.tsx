import React, { useState } from 'react';
import { PROFILE } from '../../data/portfolio';
import { MarkerArrowCurved, MarkerStarDoodle } from '../MarkerDoodles';
import {
  ContactAsciiStage,
  type ContactAsciiState,
} from '../ContactAsciiStage';
import { playClick, playSuccess } from '../../utils/zineAudio';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const MIN_SENDING_BEAT_MS = 620;

interface SentReceipt {
  name: string;
  email: string;
  subject: string;
  sentAt: string;
}

const ASCII_META: Record<
  ContactAsciiState,
  { badge: string; doodle: string; footerLeft: string }
> = {
  idle: {
    badge: 'ASCII // MAILBOX',
    doodle: 'drop a note!',
    footerLeft: 'READY TO SEND',
  },
  sending: {
    badge: 'ASCII // SENDING',
    doodle: 'on its way!',
    footerLeft: 'DELIVERING TO MY INBOX...',
  },
  sent: {
    badge: 'ASCII // SENT ★',
    doodle: 'got it! ✦',
    footerLeft: 'DELIVERED TO ARYAN',
  },
  error: {
    badge: 'ASCII // OOPS',
    doodle: 'try again!',
    footerLeft: "COULDN'T SEND — RETRY",
  },
};

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState('');

  const [status, setStatus] = useState<ContactAsciiState>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SentReceipt | null>(null);
  const [typingPulse, setTypingPulse] = useState(0);

  const triggerTypingPulse = () => {
    setTypingPulse((n) => n + 1);
    if (status === 'error') {
      setStatus('idle');
      setErrorMsg(null);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      playSuccess();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleReset = () => {
    playClick();
    setStatus('idle');
    setReceipt(null);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorMsg('Please fill in your name, email, and message first.');
      setStatus('error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('That email address looks incomplete — double-check it and try again.');
      setStatus('error');
      return;
    }

    const accessKey =
      import.meta.env.VITE_WEB3FORMS_KEY || import.meta.env.WEB3FORMS_KEY;

    if (!accessKey) {
      setErrorMsg(
        `The contact form key isn't set up yet. You can email me directly at ${PROFILE.email}.`,
      );
      setStatus('error');
      return;
    }

    setErrorMsg(null);
    setStatus('sending');
    const startedAt = performance.now();

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject || `Portfolio message from ${cleanName}`,
          message: cleanMessage,
          from_name: 'Aryan Singh Portfolio',
          botcheck,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };

      const elapsed = performance.now() - startedAt;
      if (elapsed < MIN_SENDING_BEAT_MS) {
        await new Promise((resolve) =>
          window.setTimeout(resolve, MIN_SENDING_BEAT_MS - elapsed),
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Couldn't send your message right now. Please try again.",
        );
      }

      setReceipt({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject || `Portfolio message from ${cleanName}`,
        sentAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setStatus('sent');
      playSuccess();
    } catch (err) {
      const elapsed = performance.now() - startedAt;
      if (elapsed < 350) {
        await new Promise((resolve) => window.setTimeout(resolve, 350 - elapsed));
      }
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Network error while sending. Check your connection or email me directly.',
      );
      setStatus('error');
    }
  };

  const asciiMeta = ASCII_META[status];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
      {/* Left 7 cols: Butter-Yellow Direct Message Form / Receipt */}
      <div className="lg:col-span-7 bg-[#eae77b] p-5 sm:p-7 xl:p-9 flex flex-col justify-between gap-4 border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141518] min-h-0">
        {/* Top Editorial Header */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 -rotate-1">
              <MarkerStarDoodle className="w-5 h-5" />
              <span className="font-annotation text-2xl sm:text-3xl font-bold text-[#f04491] leading-none">
                {status === 'sent' ? 'message received! ✦' : 'say hi directly!'}
              </span>
            </div>
            <span className="bg-white border-[1.5px] border-[#141518] shadow-[2px_2px_0px_#141518] px-2.5 py-0.5 font-mono-spec text-[10px] font-bold uppercase tracking-wider">
              {PROFILE.availability}
            </span>
          </div>

          <h2 className="font-poster text-4xl sm:text-5xl xl:text-[54px] uppercase leading-[0.88] text-[#141518]">
            {status === 'sent'
              ? 'MESSAGE SENT!'
              : "LET'S BUILD SOMETHING WORTH TALKING ABOUT."}
          </h2>

          <p className="font-editorial italic text-lg sm:text-xl text-[#141518]/85 leading-snug max-w-[46ch]">
            {status === 'sent'
              ? 'Your note landed straight in my inbox — I’ll get back to you soon.'
              : "Hiring for AI or backend roles, or want to collaborate on a build? Write to me right here."}
          </p>
        </div>

        {/* Center Body: Either Confirmation Receipt or Live Message Composer */}
        {status === 'sent' && receipt ? (
          <div
            role="status"
            aria-live="polite"
            className="zine-cutout p-5 sm:p-6 flex flex-col justify-between gap-5 my-auto"
          >
            <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-[#141518] pb-3">
              <span className="bg-[#eae77b] border-[1.5px] border-[#141518] px-2.5 py-0.5 font-mono-spec text-[10px] font-bold uppercase tracking-wider">
                ★ SENT CONFIRMATION
              </span>
              <span className="font-mono-spec text-xs font-bold text-[#141518]/75 tabular-nums">
                SENT AT {receipt.sentAt}
              </span>
            </div>

            <div className="space-y-2.5 text-sm text-[#141518]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]/65">
                  From
                </span>
                <span className="font-semibold">
                  {receipt.name}{' '}
                  <span className="font-mono-spec text-xs text-[#141518]/70">
                    &lt;{receipt.email}&gt;
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]/65">
                  Subject
                </span>
                <span className="font-medium text-right">{receipt.subject}</span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]/65">
                  Sent To
                </span>
                <span className="font-mono-spec text-xs font-bold text-[#f04491]">
                  {PROFILE.email}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t-[1.5px] border-[#141518]/20 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="btn-ink-solid px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Send Another Note ↺
              </button>
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-chrome px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
              >
                Resume PDF ↗
              </a>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex-1 min-h-0 flex flex-col justify-between gap-3"
          >
            {/* Hidden Honeypot */}
            <input
              type="text"
              name="botcheck"
              value={botcheck}
              onChange={(e) => setBotcheck(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="contact-name"
                  className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]"
                >
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    triggerTypingPulse();
                  }}
                  disabled={status === 'sending'}
                  className="select-text w-full bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3 py-2 text-sm font-medium text-[#141518] placeholder:text-[#141518]/40 focus:outline-none focus:border-[#f04491] focus:shadow-[3px_3px_0px_#f04491] transition-shadow disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="contact-email"
                  className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]"
                >
                  Your Email *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    triggerTypingPulse();
                  }}
                  disabled={status === 'sending'}
                  className="select-text w-full bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3 py-2 text-sm font-medium text-[#141518] placeholder:text-[#141518]/40 focus:outline-none focus:border-[#f04491] focus:shadow-[3px_3px_0px_#f04491] transition-shadow disabled:opacity-60"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="contact-subject"
                className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="Role, project idea, or just saying hi"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  triggerTypingPulse();
                }}
                disabled={status === 'sending'}
                className="select-text w-full bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3 py-2 text-sm font-medium text-[#141518] placeholder:text-[#141518]/40 focus:outline-none focus:border-[#f04491] focus:shadow-[3px_3px_0px_#f04491] transition-shadow disabled:opacity-60"
              />
            </div>

            <div className="flex-1 min-h-[96px] flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="contact-message"
                  className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]"
                >
                  Message *
                </label>
                <span className="font-mono-spec text-[10px] font-semibold text-[#141518]/65 tabular-nums">
                  {message.length} chars
                </span>
              </div>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={3}
                placeholder="Tell me a bit about the role, team, or what you're building..."
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  triggerTypingPulse();
                }}
                disabled={status === 'sending'}
                className="select-text flex-1 w-full min-h-[84px] resize-none bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3 py-2 text-sm font-medium text-[#141518] placeholder:text-[#141518]/40 focus:outline-none focus:border-[#f04491] focus:shadow-[3px_3px_0px_#f04491] transition-shadow disabled:opacity-60"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                aria-live="assertive"
                className="bg-[#f9b4d0] border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3.5 py-2 flex items-center justify-between gap-3 text-xs font-semibold text-[#141518]"
              >
                <span>{errorMsg}</span>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="font-mono-spec text-[10px] font-bold uppercase underline underline-offset-2 shrink-0 hover:text-[#f04491]"
                >
                  Email App ↗
                </a>
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="btn-ink-solid px-6 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-65 disabled:cursor-wait"
                >
                  {status === 'sending' ? 'Sending...' : 'Send Message →'}
                </button>
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-chrome px-4 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider"
                >
                  Resume PDF ↗
                </a>
              </div>

              <span className="hidden sm:inline font-mono-spec text-[10px] font-bold uppercase tracking-wider text-[#141518]/70">
                GOES STRAIGHT TO {PROFILE.email}
              </span>
            </div>
          </form>
        )}
      </div>

      {/* Right 5 cols: Sky-Blue Live Procedural ASCII Stage + Compact Direct Channels */}
      <div className="lg:col-span-5 flex flex-col h-full min-h-0">
        {/* Top ~58%: Sky-Blue Block + Procedural ASCII Mailbox */}
        <div className="flex-1 min-h-[250px] bg-[#a6d3f5] border-b-[1.5px] border-[#141518] flex flex-col justify-between overflow-hidden select-none">
          <div className="relative z-20 px-4 pt-3 flex items-start justify-between pointer-events-none">
            <div className="bg-white border-[1.5px] border-[#141518] px-2.5 py-0.5 font-mono-spec text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#141518]">
              {asciiMeta.badge}
            </div>
            <div className="flex items-start gap-1">
              <span className="font-annotation text-lg font-bold text-[#141518] -rotate-2 leading-none">
                {asciiMeta.doodle}
              </span>
              <MarkerArrowCurved className="w-7 h-5 mt-1 -scale-x-100" />
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center">
            <ContactAsciiStage state={status} typingPulse={typingPulse} />
          </div>

          <div className="relative z-20 px-4 pb-2.5 flex items-center justify-between font-mono-spec text-[10px] font-semibold text-[#141518]/80 pointer-events-none">
            <span>{asciiMeta.footerLeft}</span>
            <span>DIRECT MAILBOX</span>
          </div>
        </div>

        {/* Middle: Bubblegum-Pink Direct Email & Phone */}
        <div className="bg-[#f9b4d0] px-5 sm:px-6 py-4 border-b-[1.5px] border-[#141518] flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="block font-mono-spec text-[10px] font-bold uppercase tracking-[0.14em] text-[#141518]/70">
                Direct Email
              </span>
              <span className="font-mono-spec text-xs sm:text-sm font-bold text-[#141518] break-all">
                {PROFILE.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="btn-chrome px-3 py-1.5 text-[11px] font-bold uppercase cursor-pointer shrink-0"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="pt-2.5 border-t-[1.5px] border-[#141518]/20 flex items-baseline justify-between gap-3">
            <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.14em] text-[#141518]/70">
              Phone
            </span>
            <span className="font-poster text-xl sm:text-2xl text-[#141518] tabular-nums leading-none">
              {PROFILE.phone}
            </span>
          </div>
        </div>

        {/* Bottom: Split Black / Cream GitHub & LinkedIn */}
        <div className="grid grid-cols-2 divide-x-[1.5px] divide-[#141518] shrink-0">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-[#141518] text-white hover:bg-[#f04491] px-5 py-4 flex flex-col justify-between gap-2 transition-colors"
          >
            <span className="font-mono-spec text-[10px] uppercase tracking-wider opacity-75">
              Code
            </span>
            <span className="font-poster text-2xl sm:text-3xl uppercase leading-none">
              GitHub ↗
            </span>
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-[#f6f3ec] text-[#141518] hover:bg-[#eae77b] px-5 py-4 flex flex-col justify-between gap-2 transition-colors"
          >
            <span className="font-mono-spec text-[10px] uppercase tracking-wider opacity-70">
              Network
            </span>
            <span className="font-poster text-2xl sm:text-3xl uppercase leading-none">
              LinkedIn ↗
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};
