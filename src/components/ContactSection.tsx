import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Copy, ExternalLink, Send } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import { PROFILE } from '../data/profile';
import { validateContactForm, type ContactFormInput } from '../utils/portfolioLogic';
import { SectionReveal } from './Reveal';

/**
 * Accessible Contact section with clipboard email copy, social links,
 * and client-validated inquiry form.
 */
export function ContactSection() {
  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.email);
      } else {
        throw new Error('Clipboard unavailable');
      }
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = PROFILE.email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2000);
      } catch {
        setCopiedEmail(false);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateContactForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      setSubmitted(false);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-white/10 py-24 md:py-32"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Direct Channels */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
                08 · Contact
              </p>
              <h2
                id="contact-heading"
                className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
              >
                Let&apos;s Discuss Systems, Graphics or 2027 Roles
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {PROFILE.availability}. Reach out directly or prepare a message below.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11151E]/90 p-6">
              <p className="font-mono text-xs text-slate-400">Direct Email</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex min-h-[44px] items-center font-mono text-sm font-semibold text-[#F8FAFC] transition-colors hover:text-[#22D3EE]"
                >
                  {PROFILE.email}
                </a>

                <motion.button
                  type="button"
                  onClick={handleCopyEmail}
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0D12] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </motion.button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/10 pt-4">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-medium text-slate-300 transition-colors hover:text-[#22D3EE]"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-medium text-slate-300 transition-colors hover:text-[#22D3EE]"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Validated Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#11151E]/90 p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="contact-submitted"
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                    role="status"
                    data-testid="contact-success"
                    className="space-y-4 py-4"
                  >
                    <p className="font-mono text-xs font-semibold text-[#22D3EE]">
                      Message Prepared
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#F8FAFC]">
                      Thank you, {form.name.trim()}.
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">
                      Your note regarding &ldquo;{form.subject.trim()}&rdquo; is ready to send via{' '}
                      <a
                        href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`}
                        className="font-semibold text-[#22D3EE] underline"
                      >
                        {PROFILE.email}
                      </a>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: '', email: '', subject: '', message: '' });
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-white"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="Alex Rivera"
                          aria-invalid={Boolean(errors.name)}
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B0D12] px-3.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#22D3EE] focus:outline-none"
                        />
                        {errors.name && (
                          <p className="mt-1.5 text-xs font-medium text-rose-400">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                          placeholder="alex@company.com"
                          aria-invalid={Boolean(errors.email)}
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B0D12] px-3.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#22D3EE] focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1.5 text-xs font-medium text-rose-400">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-slate-200"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={form.subject}
                        onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                        placeholder="Systems Engineering Role / Research Inquiry"
                        aria-invalid={Boolean(errors.subject)}
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B0D12] px-3.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#22D3EE] focus:outline-none"
                      />
                      {errors.subject && (
                        <p className="mt-1.5 text-xs font-medium text-rose-400">
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-slate-200"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={form.message}
                        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        placeholder="Share role details, project context, or timeline..."
                        aria-invalid={Boolean(errors.message)}
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0D12] p-3.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#22D3EE] focus:outline-none"
                      />
                      {errors.message && (
                        <p className="mt-1.5 text-xs font-medium text-rose-400">
                          {errors.message}
                        </p>
                      )}
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#22D3EE] px-6 py-2.5 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#67E8F9]"
                    >
                      <span>Send Message</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
