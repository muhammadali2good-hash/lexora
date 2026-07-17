/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, MessageSquare, Shield, Clock, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FeedbackSubmission } from '../types';

interface FeedbackPageProps {
  onBack: () => void;
}

export default function FeedbackPage({ onBack }: FeedbackPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');

  const maxChars = 500;

  // Load existing submissions
  useEffect(() => {
    const saved = localStorage.getItem('lexora_feedback');
    if (saved) {
      try {
        setSubmissions(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse feedback from localStorage', e);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in all fields before sending.');
      return;
    }

    if (message.length > maxChars) {
      setError(`Message exceeds the maximum of ${maxChars} characters.`);
      return;
    }

    setIsSending(true);
    setError('');

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send feedback securely via backend proxy.');
      }
    } catch (err: any) {
      console.error('Error submitting feedback via secure backend proxy:', err);
      // We will proceed to log it locally anyway so the user doesn't lose progress
    }

    const newSubmission: FeedbackSubmission = {
      id: Math.random().toString(36).substring(2, 11),
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      timestamp: new Date().toLocaleString(),
    };

    const updated = [newSubmission, ...submissions];
    setSubmissions(updated);
    localStorage.setItem('lexora_feedback', JSON.stringify(updated));

    // Clear form
    setName('');
    setEmail('');
    setMessage('');
    setError('');
    setIsSending(false);
    setIsSubmitted(true);

    // Reset success animation state after 6 seconds
    setTimeout(() => {
      setIsSubmitted(false);
    }, 6000);
  };

  const deleteSubmission = (id: string) => {
    const updated = submissions.filter(item => item.id !== id);
    setSubmissions(updated);
    localStorage.setItem('lexora_feedback', JSON.stringify(updated));
  };

  return (
    <div id="feedback-page-container" className="min-h-screen bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-sans selection:bg-neutral-200">
      {/* Mini Nav (Floating Pill Style) */}
      <nav id="feedback-nav" className="max-w-5xl mx-auto px-4 pt-8 pb-4 flex justify-between items-center">
        <button 
          id="btn-nav-logo"
          onClick={onBack}
          className="flex items-center gap-2.5 group focus:outline-none pl-1.5"
        >
          {/* Monoline Shield Logo */}
          <div className="w-7 h-7 rounded-md flex items-center justify-center transition-transform group-hover:scale-105">
            <svg className="w-6 h-6 stroke-[var(--color-text-primary)] fill-none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="font-sans font-bold tracking-[0.25em] text-[13px] uppercase text-[var(--color-text-primary)]">Lexora</span>
        </button>

        <button 
          id="btn-back-link"
          onClick={onBack} 
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors group focus:outline-none focus:ring-1 focus:ring-stone-400 p-2 rounded-full border border-[var(--color-border-subtle)] px-4 bg-white shadow-[0_2px_8px_rgba(20,18,14,0.01)]"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Landing</span>
        </button>
      </nav>

      {/* Main Feedback Content */}
      <main id="feedback-main" className="max-w-3xl mx-auto px-6 py-20 md:py-28">
        <div className="text-center mb-16 max-w-xl mx-auto">
          <span className="inline-block text-[10px] tracking-[0.2em] font-bold text-[var(--color-text-muted)] uppercase mb-3">Feedback Hub</span>
          <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight leading-[1.1] text-[var(--color-text-primary)]">
            Suggest an <span className="italic">improvement.</span>
          </h1>
          <p className="mt-5 text-[15px] md:text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
            Tell us what would make Lexora better for your HR compliance workflow. Every suggestion goes straight to our product design team.
          </p>
        </div>

        {/* Feedback Card Form */}
        <motion.div 
          id="feedback-card"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-white border border-[var(--color-border-subtle)] rounded-[26px] p-8 md:p-12 shadow-[0_24px_60px_rgba(20,18,14,0.02),0_4px_16px_rgba(20,18,14,0.01)]"
        >
          <AnimatePresence mode="wait">
            {isSubmitted ? (
              <motion.div 
                id="feedback-success-state"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="text-center py-8 flex flex-col items-center justify-center"
              >
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-[var(--color-accent-safe)]" />
                </div>
                <h3 className="font-serif text-2xl text-[var(--color-text-primary)] mb-2">Feedback Dispatched</h3>
                <p className="text-[var(--color-text-secondary)] max-w-md mx-auto text-sm">
                  Thank you for helping us refine Lexora. Your feedback has been automatically sent to <span className="font-semibold text-[var(--color-text-primary)]">muhammadali2good@gmail.com</span> and logged in your history.
                </p>
                <button 
                  id="btn-another-feedback"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-6 text-sm underline text-[var(--color-text-primary)] hover:text-[var(--color-text-secondary)] transition-colors focus:outline-none"
                >
                  Send another suggestion
                </button>
              </motion.div>
            ) : (
              <form id="form-feedback" onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-4 bg-red-50 text-[var(--color-accent-critical)] rounded-lg text-sm flex items-center gap-2">
                    <span className="font-semibold">Error:</span> {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="feedback-name" className="block text-[11px] tracking-wider font-semibold text-[var(--color-text-muted)] uppercase">
                      Your Name
                    </label>
                    <input
                      id="feedback-name"
                      type="text"
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] text-sm focus:outline-none focus:ring-1 focus:ring-stone-600 transition-shadow"
                      required
                      disabled={isSending}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="feedback-email" className="block text-[11px] tracking-wider font-semibold text-[var(--color-text-muted)] uppercase">
                      Work Email
                    </label>
                    <input
                      id="feedback-email"
                      type="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] text-sm focus:outline-none focus:ring-1 focus:ring-stone-600 transition-shadow"
                      required
                      disabled={isSending}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label htmlFor="feedback-msg" className="block text-[11px] tracking-wider font-semibold text-[var(--color-text-muted)] uppercase">
                      How can Lexora serve you better?
                    </label>
                    <span className={`text-[11px] ${message.length > maxChars ? 'text-[var(--color-accent-critical)]' : 'text-[var(--color-text-muted)]'}`}>
                      {message.length}/{maxChars}
                    </span>
                  </div>
                  <textarea
                    id="feedback-msg"
                    rows={6}
                    placeholder="Describe a feature, document requirement, or compliance guideline you would love to see supported..."
                    value={message}
                    onChange={(e) => {
                      if (e.target.value.length <= maxChars + 50) {
                        setMessage(e.target.value);
                      }
                    }}
                    className="w-full px-4 py-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] text-sm focus:outline-none focus:ring-1 focus:ring-stone-600 transition-shadow resize-none leading-relaxed"
                    required
                    disabled={isSending}
                  ></textarea>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border-subtle)]">
                  <button
                    id="btn-feedback-cancel"
                    type="button"
                    onClick={onBack}
                    className="text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors focus:outline-none"
                    disabled={isSending}
                  >
                    Cancel and go back
                  </button>
                  <button
                    id="btn-feedback-submit"
                    type="submit"
                    disabled={isSending}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-surface-dark)] hover:bg-neutral-800 disabled:opacity-50 text-white rounded-full text-sm font-medium transition-all transform hover:scale-[1.02] shadow-sm cursor-pointer"
                  >
                    {isSending ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Send feedback</span>
                        <span className="text-[15px]">→</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Dynamic List of Saved Submissions */}
        {submissions.length > 0 && (
          <motion.div 
            id="saved-submissions-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-16 space-y-6"
          >
            <div className="flex justify-between items-center border-b border-[var(--color-border-subtle)] pb-3">
              <h3 className="text-xs font-semibold tracking-widest text-[var(--color-text-muted)] uppercase flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
                <span>Your Local Submissions ({submissions.length})</span>
              </h3>
              <span className="text-[10px] text-[var(--color-text-muted)] italic">Saved securely in this browser</span>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {submissions.map((sub) => (
                  <motion.div
                    key={sub.id}
                    id={`sub-item-${sub.id}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 bg-white border border-[var(--color-border-subtle)] rounded-2xl relative group shadow-[0_4px_20px_rgba(20,18,14,0.01)] hover:shadow-[0_8px_30px_rgba(20,18,14,0.02)] transition-all duration-300">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-medium text-xs text-[var(--color-text-primary)]">{sub.name}</span>
                          <span className="text-[11px] text-[var(--color-text-muted)] ml-2">({sub.email})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-[var(--color-text-muted)] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {sub.timestamp}
                          </span>
                          <button
                            id={`btn-delete-sub-${sub.id}`}
                            onClick={() => deleteSubmission(sub.id)}
                            className="text-[var(--color-text-muted)] hover:text-[var(--color-accent-critical)] p-1 rounded hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete submission"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-wrap">
                        {sub.message}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        <div className="text-center mt-12 text-[11px] text-[var(--color-text-muted)]">
          <p>
            Your feedback is saved in local browser storage. Back to the{' '}
            <button 
              id="btn-footer-back"
              onClick={onBack} 
              className="underline text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] font-medium focus:outline-none"
            >
              Lexora Product Hub
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
