'use client';

import React, { useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import { Mail, Linkedin, Github, Copy, Check, Send, ArrowUpRight } from 'lucide-react';
import { PortfolioData } from '../types';

interface ContactProps {
  contact?: PortfolioData['contact'];
}

export const Contact: React.FC<ContactProps> = ({ contact: propContact }) => {
  const contact = propContact || portfolioData.contact;

  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(contact.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyDraft = () => {
    const fullDraft = `Subject: ${subject || `Inquiry from ${senderName || 'Portfolio Visitor'}`}\n\n${message}\n\n— Sent from Shiva Peddi's Portfolio Contact Form by ${senderName || 'Anonymous'}`;
    navigator.clipboard.writeText(fullDraft);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2500);
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = senderName.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanSubject || !cleanMessage) return;

    const mailtoSubject = encodeURIComponent(
      cleanSubject || `Inquiry from ${cleanName || 'Portfolio Visitor'}`
    );
    const bodyContent = `${cleanMessage}\n\n— Sent from Shiva Peddi's Portfolio Contact Form by ${
      cleanName || 'Anonymous'
    }`;
    const mailtoBody = encodeURIComponent(bodyContent);

    setDraftReady(true);
    window.location.href = `mailto:${contact.email}?subject=${mailtoSubject}&body=${mailtoBody}`;
  };

  return (
    <section
      id="contact"
      className="py-20 lg:py-28 bg-[#F5F5F2] dark:bg-[#111111] text-[#111111] dark:text-[#F5F5F2] border-t border-[#D8D8D5] dark:border-[#333333] relative overflow-hidden transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              {contact.sectionLabel}
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase self-start sm:self-auto">
            [ 07 // TRANSMISSION ]
          </span>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Big Editorial Headline & Links */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div>
              <div className="space-y-1 select-none">
                <h2 className="font-sans text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[0.9] text-[#111111] dark:text-[#F5F5F2]">
                  {contact.headlinePart1}
                </h2>
                <h2 className="font-sans text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[0.9] text-stroke-editorial">
                  {contact.headlinePart2}
                </h2>
                <h2 className="font-sans text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[0.9] text-[#111111] dark:text-[#F5F5F2]">
                  {contact.headlinePart3}
                </h2>
              </div>

              <p className="font-sans text-base sm:text-lg text-[#666666] dark:text-[#A8A8A8] mt-8 max-w-md leading-relaxed">
                {contact.supportingText}
              </p>
            </div>

            {/* Direct Channel & Buttons */}
            <div className="space-y-6 pt-6 border-t border-[#D8D8D5] dark:border-[#333333]">
              <div>
                <div className="font-mono text-[11px] tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-2">
                  // PRIMARY INBOX
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${contact.email}`}
                    className="font-mono text-base sm:text-lg text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4"
                  >
                    {contact.email}
                  </a>

                  <button
                    id="copy-email-btn"
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#E8E8E5] dark:bg-[#202020] hover:bg-[#D8D8D5] dark:hover:bg-[#282828] text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333] font-mono text-xs transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">COPIED ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>COPY EMAIL</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Social Channels */}
              <div className="flex flex-wrap gap-3">
                <a
                  href={`mailto:${contact.email}?subject=Inquiry%20from%20Portfolio`}
                  className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] hover:bg-black dark:bg-[#F5F5F2] dark:text-[#111111] dark:hover:bg-white px-4 py-2.5 font-mono text-xs font-bold tracking-wider uppercase transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>EMAIL ME</span>
                </a>

                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] hover:border-[#111111] dark:hover:border-[#F5F5F2] bg-white dark:bg-[#181818] text-[#111111] dark:text-[#F5F5F2] px-4 py-2.5 font-mono text-xs tracking-wider uppercase transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LINKEDIN</span>
                  <ArrowUpRight className="w-3 h-3 text-[#666666] dark:text-[#A8A8A8]" />
                </a>

                <a
                  href={contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] hover:border-[#111111] dark:hover:border-[#F5F5F2] bg-white dark:bg-[#181818] text-[#111111] dark:text-[#F5F5F2] px-4 py-2.5 font-mono text-xs tracking-wider uppercase transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GITHUB</span>
                  <ArrowUpRight className="w-3 h-3 text-[#666666] dark:text-[#A8A8A8]" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Transmission Composer Form */}
          <div className="lg:col-span-6 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#D8D8D5] dark:border-[#333333]">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                TRANSMISSION COMPOSER
              </span>
              <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8]">
                EMAIL CLIENT PREVIEW
              </span>
            </div>

            <form onSubmit={handleSendEmail} className="space-y-4">
              <div>
                <label htmlFor="contact-sender-name" className="block font-mono text-xs uppercase tracking-wider text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Your Name / Organization
                </label>
                <input
                  id="contact-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g. Alex Morgan / Acme Corp"
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] text-[#111111] dark:text-[#F5F5F2] font-sans text-sm focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2] transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="block font-mono text-xs uppercase tracking-wider text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Subject / Topic
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. SDE Role / Project Collaboration / Technical Discussion"
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] text-[#111111] dark:text-[#F5F5F2] font-sans text-sm focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2] transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block font-mono text-xs uppercase tracking-wider text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Message Details
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your note or opportunity details here..."
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] text-[#111111] dark:text-[#F5F5F2] font-sans text-sm focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2] transition-colors resize-none"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-[#111111] text-[#F5F5F2] hover:bg-black dark:bg-[#F5F5F2] dark:text-[#111111] dark:hover:bg-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>OPEN IN EMAIL CLIENT</span>
                </button>
              </div>

              {draftReady && (
                <div className="p-3 bg-[#E8E8E5] dark:bg-[#202020] border border-[#D8D8D5] dark:border-[#333333] text-xs font-mono space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                    <Check className="w-4 h-4 shrink-0" />
                    <span className="font-semibold">Email draft launched in your default mail app!</span>
                  </div>
                  <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8]">
                    If your email client didn&apos;t open automatically, you can copy the full draft below to paste into Gmail, Outlook, or your preferred service:
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] text-[11px] font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#252525] transition-colors cursor-pointer"
                  >
                    {copiedDraft ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">DRAFT COPIED ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>COPY FULL MESSAGE DRAFT</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] text-center pt-2">
                * Prepares a pre-filled draft in your device&apos;s default email application.
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
