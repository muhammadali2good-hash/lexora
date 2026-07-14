/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, ArrowRight, CheckCircle, AlertTriangle, AlertCircle, 
  Search, Sliders, RefreshCw, FileText, CheckCircle2, 
  BookOpen, HelpCircle, Download, Network, Clock, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  INITIAL_AUDIT_TRAIL, 
  PIPELINE_STEPS, 
  NETWORK_NODES, 
  NETWORK_LINKS, 
  NODE_DETAILS 
} from '../data/lexoraData';
import { AuditTrailItem, SourceNode, ComplianceComponent } from '../types';

interface LandingPageProps {
  onNavigateToFeedback: () => void;
}

export default function LandingPage({ onNavigateToFeedback }: LandingPageProps) {
  // Waitlist email form state
  const [email, setEmail] = useState('');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [registeredEmail, setRegisteredEmail] = useState('');

  // Hero document review section simulation state
  const [heroAnalysisState, setHeroAnalysisState] = useState<'flagged' | 'resolving' | 'resolved'>('flagged');

  // Interactive Document highlight details state
  const [selectedHighlight, setSelectedHighlight] = useState<string | null>('bias');

  // Stepper state
  const [activeStepId, setActiveStepId] = useState<string>('02');

  // Interactive Score state
  const [toneScore, setToneScore] = useState<number>(98);
  const [evidenceCount, setEvidenceCount] = useState<number>(12); // out of 12
  const [precedentMatch, setPrecedentMatch] = useState<number>(94);
  const [overallScore, setOverallScore] = useState<number>(72);

  // Recompute score dynamically
  useEffect(() => {
    // Score recalculation weighted formula
    const calculated = Math.round(
      (toneScore * 0.4) + 
      ((evidenceCount / 12) * 100 * 0.3) + 
      (precedentMatch * 0.3)
    );
    setOverallScore(calculated);
  }, [toneScore, evidenceCount, precedentMatch]);

  // Network graph node state
  const [selectedNodeId, setSelectedNodeId] = useState<string>('doc');

  // Risk Resolution Simulation state (Section 7)
  const [risksResolved, setRisksResolved] = useState<number>(0); // 0, 1, 2, 3 (all resolved)
  const [isResolvingTransition, setIsResolvingTransition] = useState<boolean>(false);

  // Audit trail search & filtering
  const [auditSearch, setAuditSearch] = useState<string>('');
  const [auditFilter, setAuditFilter] = useState<'all' | 'critical' | 'warning' | 'completed'>('all');
  const [auditItems, setAuditItems] = useState<AuditTrailItem[]>(INITIAL_AUDIT_TRAIL);
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  // Counter animation values
  const [documentsCounter, setDocumentsCounter] = useState<number>(13800);
  const [risksCounter, setRisksCounter] = useState<number>(2740);

  // Count up stats
  useEffect(() => {
    const docInterval = setInterval(() => {
      setDocumentsCounter(prev => {
        if (prev >= 14208) {
          clearInterval(docInterval);
          return 14208;
        }
        return prev + 12;
      });
    }, 25);

    const riskInterval = setInterval(() => {
      setRisksCounter(prev => {
        if (prev >= 2913) {
          clearInterval(riskInterval);
          return 2913;
        }
        return prev + 4;
      });
    }, 25);

    return () => {
      clearInterval(docInterval);
      clearInterval(riskInterval);
    };
  }, []);

  // Form submit handler
  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setWaitlistStatus('error');
      return;
    }

    setWaitlistStatus('submitting');
    const targetEmail = email.trim();
    setRegisteredEmail(targetEmail);

    // Save locally
    const savedWaitlist = JSON.parse(localStorage.getItem('lexora_waitlist_emails') || '[]');
    if (!savedWaitlist.includes(targetEmail)) {
      savedWaitlist.push(targetEmail);
      localStorage.setItem('lexora_waitlist_emails', JSON.stringify(savedWaitlist));
    }
    localStorage.setItem('lexora_waitlist_email', targetEmail);

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email: targetEmail
        })
      });
      const resData = await response.json();
      console.log('Secure sync proxy response:', resData);
    } catch (error) {
      console.error('Failed to submit waitlist securely via backend proxy:', error);
    }

    // Always succeed so user doesn't block, and show helpful message
    setWaitlistStatus('success');
    setEmail('');
  };

  // Simulate risk melting transition
  const handleResolveRiskStep = () => {
    if (risksResolved >= 3) {
      // Reset
      setRisksResolved(0);
      return;
    }
    setIsResolvingTransition(true);
    setTimeout(() => {
      setRisksResolved(prev => prev + 1);
      setIsResolvingTransition(false);
    }, 450);
  };

  // Simulate exporting audit log
  const handleExportAudit = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    }, 2000);
  };

  // Filtered audit list
  const filteredAuditItems = auditItems.filter(item => {
    const matchesSearch = item.event.toLowerCase().includes(auditSearch.toLowerCase()) || 
                          item.details.toLowerCase().includes(auditSearch.toLowerCase());
    if (!matchesSearch) return false;
    if (auditFilter === 'all') return true;
    if (auditFilter === 'critical') return item.status === 'critical';
    if (auditFilter === 'warning') return item.status === 'warning';
    if (auditFilter === 'completed') return item.status === 'completed' || item.status === 'safe';
    return true;
  });

  return (
    <div id="lexora-landing" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-sans antialiased selection:bg-neutral-200">
      
      {/* 1. Nav (Sticky) */}
      <header id="landing-header" className="sticky top-0 z-50 bg-[var(--color-bg-primary)]/80 backdrop-blur-md border-b border-[var(--color-border-subtle)] transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo & Wordmark */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center">
              <svg className="w-7 h-7 stroke-[var(--color-text-primary)] fill-none stroke-[1.5]" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="font-sans font-bold tracking-[0.2em] text-base uppercase">Lexora</span>
          </div>

          {/* Center Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider text-[var(--color-text-secondary)] uppercase">
            <a href="#pipeline-section" className="hover:text-[var(--color-text-primary)] transition-colors">Product</a>
            <a href="#score-section" className="hover:text-[var(--color-text-primary)] transition-colors">Intelligence</a>
            <a href="#grounding-section" className="hover:text-[var(--color-text-primary)] transition-colors">Practice</a>
            <a href="#audit-section" className="hover:text-[var(--color-text-primary)] transition-colors">Resources</a>
          </nav>

          {/* Action button */}
          <div>
            <button 
              id="nav-btn-feedback"
              onClick={onNavigateToFeedback}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-surface-dark)] text-white hover:bg-neutral-800 rounded-full text-xs font-semibold uppercase tracking-wider transition-all transform hover:scale-[1.02] cursor-pointer"
            >
              <span>Suggest an improvement</span>
              <span className="text-[14px]">→</span>
            </button>
          </div>
        </div>
      </header>

      {/* Section 1 — Hero */}
      <section id="hero-section" className="relative pt-12 pb-24 md:pt-20 md:pb-32 overflow-hidden px-6">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-[var(--color-accent-safe)] rounded-full animate-ping"></span>
            <span className="text-[10px] uppercase tracking-widest font-bold text-[var(--color-text-muted)]">Introducing Lexora HR</span>
          </div>

          {/* Headline pairing upright + italic */}
          <h1 className="font-serif text-5xl md:text-7xl font-normal text-[var(--color-text-primary)] tracking-tight leading-[1.08] max-w-4xl mx-auto">
            Confidence <span className="italic font-normal">before you press</span> send.
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-lg md:text-xl text-[var(--color-text-secondary)] max-w-2xl mx-auto font-sans leading-relaxed">
            Lexora is the AI compliance intelligence layer that reviews every HR document — for tone, risk, and policy alignment — before it ever reaches an employee.
          </p>

          {/* Waitlist Early Access Form */}
          <div className="mt-10 max-w-md mx-auto">
            <form onSubmit={handleWaitlistSubmit} className="flex flex-col sm:flex-row gap-2.5 p-1.5 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-full shadow-sm">
              <input 
                id="hero-email-input"
                type="email" 
                placeholder="you@company.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-grow px-5 py-3 text-sm rounded-full bg-transparent text-[var(--color-text-primary)] focus:outline-none placeholder-[var(--color-text-muted)] border-none disabled:opacity-50"
                required
                disabled={waitlistStatus === 'submitting'}
              />
              <button 
                id="hero-btn-submit"
                type="submit"
                disabled={waitlistStatus === 'submitting'}
                className="px-6 py-3 bg-[var(--color-surface-dark)] text-white rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-50 transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
              >
                {waitlistStatus === 'submitting' ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Get early access →</span>
                )}
              </button>
            </form>

            {/* Notification messages */}
            <AnimatePresence mode="wait">
              {waitlistStatus === 'success' && (
                <motion.p 
                  initial={{ opacity: 0, y: 5 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0 }}
                  className="text-xs text-[var(--color-accent-safe)] font-medium mt-3"
                >
                  ✓ Registered! We have logged <span className="underline">{registeredEmail}</span> for priority access.
                </motion.p>
              )}
              {waitlistStatus === 'error' && (
                <motion.p 
                  initial={{ opacity: 0, y: 5 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0 }}
                  className="text-xs text-[var(--color-accent-critical)] font-medium mt-3"
                >
                  ⚠ Please enter a valid company email address.
                </motion.p>
              )}
            </AnimatePresence>

            <p className="mt-3 text-xs text-[var(--color-text-muted)]">
              No spam, cancel anytime · Trusted by compliance teams building the future
            </p>
          </div>

          {/* Centerpiece Visual: Floating Interactive Analysis Mockup Card */}
          <div className="mt-16 md:mt-24 relative max-w-4xl mx-auto">
            {/* Background glowing engine orb */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-[#7FB2FF] opacity-15 blur-3xl animate-orb-breathe pointer-events-none"></div>
            
            {/* The Floating Document Analysis Card */}
            <div className="relative bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-6 md:p-8 shadow-[0_30px_70px_rgba(20,18,14,0.06)] text-left z-10 overflow-hidden">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--color-border-subtle)] text-[10px] tracking-widest font-bold text-[var(--color-text-muted)] uppercase">
                <span>HR POLICY REVIEW — HANDBOOK UPDATE</span>
                <span className="flex items-center gap-1.5 bg-amber-50 text-[var(--color-accent-warning)] px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 bg-[var(--color-accent-warning)] rounded-full"></span>
                  Active Analysis
                </span>
              </div>

              {/* Chat timeline simulation */}
              <div className="space-y-5">
                {/* User Message */}
                <div className="flex gap-4 items-start">
                  <div className="w-7 h-7 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[10px] font-bold text-[var(--color-text-secondary)]">HR</div>
                  <div className="flex-1">
                    <span className="text-[10px] font-semibold text-[var(--color-text-muted)] tracking-wider uppercase block mb-1">HR Operations Lead</span>
                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-r-xl rounded-bl-xl text-xs text-[var(--color-text-primary)] leading-relaxed max-w-xl">
                      "Reviewing termination language ahead of next week's board meeting — want it aligned with our recent restructure and layoffs."
                    </div>
                  </div>
                </div>

                {/* AI Compliance Response */}
                <div className="flex gap-4 items-start">
                  <div className="w-7 h-7 rounded-full bg-stone-900 flex items-center justify-center text-[10px] font-bold text-white">L</div>
                  <div className="flex-1">
                    <span className="text-[10px] font-bold text-[var(--color-text-primary)] tracking-wider uppercase block mb-1">AI Compliance Analysis</span>
                    
                    <div className="p-4 bg-[var(--color-surface-dark)] text-neutral-200 rounded-r-xl rounded-bl-xl text-xs space-y-3 leading-relaxed max-w-2xl border border-stone-800">
                      <p>
                        <span className="text-[var(--color-accent-critical)] font-semibold">Language flagged:</span> The phrasing <span className="italic text-red-300 line-through">"immediate severance and waiver submission"</span> reads as possible redundancy bias risk. Conflicts with company handbook policy <span className="text-[var(--color-accent-warning)] font-medium">§4.2 (Procedure Consultation Window)</span> in its current form.
                      </p>
                      
                      <div className="flex items-center gap-4 pt-2 border-t border-neutral-800 text-[11px] text-neutral-400">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white">Confidence score:</span>
                          <span className="text-[var(--color-accent-warning)] font-semibold">92%</span>
                        </div>
                        <div className="w-24 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-gradient-to-r from-[var(--color-accent-critical)] to-[var(--color-accent-safe)]"
                            initial={{ width: '0%' }}
                            animate={{ width: '92%' }}
                            transition={{ duration: 1.5, delay: 0.5 }}
                          />
                        </div>
                        <button 
                          type="button"
                          onClick={() => setHeroAnalysisState('resolved')}
                          className="ml-auto text-stone-300 hover:text-white underline font-semibold focus:outline-none"
                        >
                          Resolve Draft
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Simulated Success state when resolved */}
                {heroAnalysisState === 'resolved' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-4 items-start"
                  >
                    <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] font-bold text-white">✓</div>
                    <div className="flex-1">
                      <span className="text-[10px] font-semibold text-[var(--color-accent-safe)] tracking-wider uppercase block mb-1">Optimized Compliant Revision</span>
                      <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-r-xl rounded-bl-xl text-xs text-neutral-800 leading-relaxed max-w-2xl">
                        <span className="font-semibold text-emerald-800">Lexora Rewrite Approved:</span> "Subject to standard consultation reviews pursuant to Handbook §4.2, structured transition provisions shall apply..."
                        <div className="mt-2 text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Checked & aligned with Employment Rights Act 1996 schedule 4
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Floating Stats Chips around the card */}
            <div id="stat-chip-1" className="absolute -top-6 -left-4 md:-left-12 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-full px-4 py-2.5 shadow-[0_10px_30px_rgba(20,18,14,0.03)] text-left flex items-center gap-2.5 z-20 hover:scale-105 transition-transform duration-300">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-400"></div>
              <div>
                <p className="text-[14px] font-mono font-semibold tracking-tight leading-none">
                  {documentsCounter.toLocaleString()}
                </p>
                <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-wider mt-0.5">Documents reviewed</p>
              </div>
            </div>

            <div id="stat-chip-2" className="absolute -bottom-6 -right-2 md:-right-8 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-full px-4 py-2.5 shadow-[0_10px_30px_rgba(20,18,14,0.03)] text-left flex items-center gap-2.5 z-20 hover:scale-105 transition-transform duration-300">
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent-critical)]"></div>
              <div>
                <p className="text-[14px] font-mono font-semibold tracking-tight leading-none">
                  {risksCounter.toLocaleString()}
                </p>
                <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-wider mt-0.5">Risks Flagged</p>
              </div>
            </div>

            <div id="stat-chip-3" className="absolute bottom-1/2 -right-8 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-full px-4 py-2.5 shadow-[0_10px_30px_rgba(20,18,14,0.03)] text-left hidden lg:flex items-center gap-2.5 z-20 hover:scale-105 transition-transform duration-300">
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent-safe)]"></div>
              <div>
                <p className="text-[14px] font-mono font-semibold tracking-tight leading-none">1.4s</p>
                <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-wider mt-0.5">Avg response time</p>
              </div>
            </div>
          </div>

          {/* Dotted horizontal divider with 3 labels */}
          <div className="mt-20 border-t border-dashed border-[var(--color-border-subtle)] pt-6 grid grid-cols-3 text-center">
            <div>
              <span className="text-[10px] tracking-[0.15em] font-bold text-[var(--color-text-muted)] uppercase">PART 1 — TONE</span>
            </div>
            <div className="border-x border-[var(--color-border-subtle)]">
              <span className="text-[10px] tracking-[0.15em] font-bold text-[var(--color-text-muted)] uppercase">PART 2 — RISK</span>
            </div>
            <div>
              <span className="text-[10px] tracking-[0.15em] font-bold text-[var(--color-text-muted)] uppercase">PART 3 — POLICY</span>
            </div>
          </div>

          {/* The soft glass sphere/orb graphic beneath */}
          <div className="mt-12 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[#7FB2FF]/30 border border-[#7FB2FF]/50 flex items-center justify-center animate-orb-breathe shadow-[0_0_20px_rgba(127,178,255,0.4)]">
              <Shield className="w-6 h-6 text-indigo-700 stroke-[1.5]" />
            </div>
            <span className="text-[10px] tracking-wider text-[var(--color-text-muted)] uppercase mt-3">Active Grounding Engine (G3.5)</span>
          </div>

          {/* Muted grayscale client logos */}
          <div className="mt-16 pt-8 border-t border-[var(--color-border-subtle)] text-center">
            <p className="text-[11px] uppercase tracking-widest font-semibold text-[var(--color-text-muted)] mb-8">
              Trusted by compliance leaders building the future
            </p>
            <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-40 grayscale hover:opacity-60 transition-opacity">
              <span className="font-serif font-bold text-xl tracking-tight text-[var(--color-text-primary)]">HARBOUR & CO</span>
              <span className="font-sans font-black text-lg tracking-widest text-[var(--color-text-primary)]">V E L O C I T Y</span>
              <span className="font-mono font-medium text-sm text-[var(--color-text-primary)]">[AETHER_HR]</span>
              <span className="font-serif italic font-normal text-xl text-[var(--color-text-primary)]">Lexington.</span>
              <span className="font-sans font-semibold text-sm tracking-widest text-[var(--color-text-primary)]">N O R D I C</span>
            </div>
          </div>

        </div>
      </section>

      {/* Section 2 — Cost framing */}
      <section id="cost-framing-section" className="py-20 md:py-28 bg-[var(--color-bg-secondary)] px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-3xl mb-16">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--color-text-muted)] block mb-3">The Liability Margin</span>
            <h2 className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[var(--color-text-primary)] leading-tight">
              One sentence can cost <span className="italic font-normal">£1.2M.</span>
            </h2>
            <p className="mt-4 text-base md:text-lg text-[var(--color-text-secondary)] leading-relaxed">
              Tribunal exposure hides inside language that felt fine when written. Lexora reads every draft the way a specialist employment lawyer would — sentence by sentence.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Left Card: Input with highlights */}
            <div className="bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-6 md:p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex justify-between items-center pb-4 mb-6 border-b border-[var(--color-border-subtle)]">
                  <span className="text-[10px] font-bold tracking-widest text-[var(--color-text-muted)] uppercase">COMPLIANCE REVIEW — DRAFT OFFER LETTER</span>
                  <span className="text-xs text-[var(--color-accent-critical)] font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-accent-critical)]"></span>
                    High Exposure
                  </span>
                </div>

                <div className="font-serif text-[18px] md:text-[20px] leading-relaxed text-[var(--color-text-primary)] space-y-4">
                  <p>
                    "We are pleased to offer you this leadership role. Please note that during your 
                    <span 
                      onClick={() => setSelectedHighlight('probation')}
                      className={`cursor-pointer px-1 py-0.5 rounded transition-all duration-200 ${selectedHighlight === 'probation' ? 'bg-amber-100 ring-2 ring-amber-400' : 'bg-amber-50 hover:bg-amber-100'}`}
                    >
                      initial probation period of six months
                    </span>
                    , the company reserves the absolute right to 
                    <span 
                      onClick={() => setSelectedHighlight('termination')}
                      className={`cursor-pointer px-1 py-0.5 rounded transition-all duration-200 ${selectedHighlight === 'termination' ? 'bg-red-100 ring-2 ring-red-400' : 'bg-red-50 hover:bg-red-100'}`}
                    >
                      terminate employment immediately without notice
                    </span>
                     for underperformance."
                  </p>
                  <p className="text-sm font-sans text-[var(--color-text-secondary)] italic">
                    * Click the highlighted phrases above to see Lexora's legal reasoning and real-time handbook citations on the right.
                  </p>
                </div>
              </div>

              {/* Exposure tags */}
              <div className="mt-8 pt-6 border-t border-[var(--color-border-subtle)] flex flex-wrap gap-4">
                <div className="flex items-center gap-2 bg-red-50 text-[var(--color-accent-critical)] px-3 py-1.5 rounded-full text-xs font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Bias risk: 3</span>
                </div>
                <div className="flex items-center gap-2 bg-amber-50 text-[var(--color-accent-warning)] px-3 py-1.5 rounded-full text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Legal risk: 2</span>
                </div>
                <div className="flex items-center gap-2 bg-stone-100 text-[var(--color-text-secondary)] px-3 py-1.5 rounded-full text-xs font-semibold">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Missing clause: 4</span>
                </div>
              </div>
            </div>

            {/* Right Card: Recommendation mapping */}
            <div className="bg-[var(--color-surface-dark)] border border-stone-800 rounded-2xl p-6 md:p-8 text-neutral-300 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex justify-between items-center pb-4 mb-6 border-b border-stone-800">
                  <span className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">LEXORA RE-WRITE & COMPLIANCE VERDICT</span>
                  <span className="text-xs text-[var(--color-accent-safe)] font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-accent-safe)]"></span>
                    Ready (92% Confidence)
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {selectedHighlight === 'probation' && (
                    <motion.div 
                      key="probation-details"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <span className="text-[10px] font-semibold tracking-wider text-[var(--color-accent-warning)] uppercase bg-amber-950/40 border border-amber-900 px-2.5 py-1 rounded-full">
                        AMBER RISK: PROBATION OVER-REACH
                      </span>
                      <h4 className="font-serif text-xl text-white">Handbook Discrepancy & Statutory Minimum</h4>
                      <p className="text-xs leading-relaxed text-neutral-400">
                        "Your company handbook (§3.1) sets probation at three months, not six. Standardizing this without an explicit variance trigger creates contract inconsistency which employees can challenge pre-commencement."
                      </p>
                      <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl text-xs font-mono space-y-1.5 text-neutral-300">
                        <span className="text-[var(--color-accent-safe)] font-semibold block mb-1">✓ RECOMMENDED ADJUSTMENT:</span>
                        "initial probationary period of three months (subject to extension as outlined in §3.1 of the Employee Handbook)"
                      </div>
                    </motion.div>
                  )}

                  {selectedHighlight === 'termination' && (
                    <motion.div 
                      key="termination-details"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <span className="text-[10px] font-semibold tracking-wider text-[var(--color-accent-critical)] uppercase bg-red-950/40 border border-red-900 px-2.5 py-1 rounded-full">
                        CRITICAL RISK: NOTICE EXCLUSION
                      </span>
                      <h4 className="font-serif text-xl text-white">Tribunal Notice Requirements Violations</h4>
                      <p className="text-xs leading-relaxed text-neutral-400">
                        "Under common law and Section 86 of the Employment Rights Act 1996, immediately terminating for underperformance without notice is legally unenforceable unless direct gross misconduct is proven. This clause exposes you to direct unfair dismissal claims."
                      </p>
                      <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl text-xs font-mono space-y-1.5 text-neutral-300">
                        <span className="text-[var(--color-accent-safe)] font-semibold block mb-1">✓ RECOMMENDED ADJUSTMENT:</span>
                        "terminate employment during probation by giving one week's written notice, or payment in lieu of notice, as governed by local regulatory guidelines."
                      </div>
                    </motion.div>
                  )}

                  {!selectedHighlight && (
                    <motion.div 
                      key="default-details"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12 text-neutral-500 text-sm"
                    >
                      Click on any highlighted phrase on the left to see the compliance analysis and legal recommendations.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-8 pt-6 border-t border-stone-800 text-[11px] text-neutral-400 flex items-center justify-between">
                <span>Grounded in your handbook & statutes</span>
                <button 
                  onClick={() => setSelectedHighlight(selectedHighlight === 'probation' ? 'termination' : 'probation')}
                  className="text-xs font-bold text-white hover:underline focus:outline-none flex items-center gap-1.5"
                >
                  <span>Toggle highlight</span>
                  <RefreshCw className="w-3 h-3 animate-spin-slow" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Section 3 — Five-stage pipeline */}
      <section id="pipeline-section" className="py-20 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-3xl mb-12 text-center md:text-left">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--color-text-muted)] block mb-3">Processing Pipeline</span>
            <h2 className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[var(--color-text-primary)] leading-tight">
              The document goes in. <span className="italic font-normal">Confidence comes out.</span>
            </h2>
            <p className="mt-4 text-base md:text-lg text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
              Every draft passes through five compliance steps — grounded, cited, and auditable at every step of the vetting cycle. Click each stage to explore the telemetry.
            </p>
          </div>

          {/* Clickable horizontal stepper */}
          <div className="border-b border-[var(--color-border-subtle)] mb-12 overflow-x-auto">
            <div className="flex md:grid md:grid-cols-5 min-w-[640px] text-center">
              {PIPELINE_STEPS.map((step) => {
                const isActive = step.id === activeStepId;
                return (
                  <button
                    key={step.id}
                    id={`pipeline-step-${step.id}`}
                    onClick={() => setActiveStepId(step.id)}
                    className={`pb-4 pt-2 border-b-2 font-mono text-sm tracking-widest flex flex-col items-center gap-1.5 transition-all focus:outline-none ${isActive ? 'border-[var(--color-surface-dark)] text-[var(--color-text-primary)] font-bold' : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'}`}
                  >
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-stone-100">
                      {step.id}
                    </span>
                    <span className="text-xs uppercase font-sans font-semibold">{step.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stepper details */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Step Left card */}
            <div className="lg:col-span-7 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-8 shadow-sm">
              <AnimatePresence mode="wait">
                {PIPELINE_STEPS.map((step) => {
                  if (step.id !== activeStepId) return null;
                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] tracking-widest font-bold text-[var(--color-text-muted)] uppercase">STAGE {step.id} / 05</span>
                          <h3 className="font-serif text-3xl font-normal text-[var(--color-text-primary)] mt-1">{step.title}</h3>
                        </div>
                        <div className="bg-stone-50 border border-[var(--color-border-subtle)] rounded-xl px-4 py-2 text-right">
                          <span className="text-[9px] text-[var(--color-text-muted)] uppercase block font-semibold">{step.statLabel}</span>
                          <span className="font-mono text-xs font-bold text-neutral-800">{step.statVal}</span>
                        </div>
                      </div>

                      <p className="text-sm md:text-base text-[var(--color-text-secondary)] leading-relaxed">
                        {step.description}
                      </p>

                      <div className="pt-6 border-t border-[var(--color-border-subtle)]">
                        <span className="text-[10px] tracking-wider font-bold text-[var(--color-text-muted)] uppercase block mb-3">INTERNAL PIPELINE TELEMETRY</span>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {step.evidence.map((item, index) => (
                            <li key={index} className="flex items-center gap-2.5 text-xs text-[var(--color-text-secondary)]">
                              <CheckCircle2 className="w-4 h-4 text-[var(--color-accent-safe)] flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Step Right verdict card (Static / Contextual) */}
            <div className="lg:col-span-5 bg-[var(--color-surface-dark)] border border-stone-800 rounded-2xl p-8 text-neutral-300 shadow-xl self-stretch flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">GROUNDING SOURCE COVERAGE</span>
                
                <div className="mt-6 space-y-4">
                  <div className="flex justify-between items-center text-xs p-3.5 bg-stone-900 rounded-xl border border-stone-800">
                    <span className="font-medium text-white">Employment Rights Act 1996</span>
                    <span className="font-mono text-xs text-[var(--color-accent-safe)]">3 clauses</span>
                  </div>
                  <div className="flex justify-between items-center text-xs p-3.5 bg-stone-900 rounded-xl border border-stone-800">
                    <span className="font-medium text-white">Company Handbook</span>
                    <span className="font-mono text-xs text-[var(--color-accent-safe)]">4 sections</span>
                  </div>
                  <div className="flex justify-between items-center text-xs p-3.5 bg-stone-900 rounded-xl border border-stone-800">
                    <span className="font-medium text-white">Recent Case Law (England & Wales)</span>
                    <span className="font-mono text-xs text-[var(--color-accent-safe)]">1 precedent</span>
                  </div>
                  <div className="flex justify-between items-center text-xs p-3.5 bg-stone-900 rounded-xl border border-stone-800">
                    <span className="font-medium text-white">Manager Compensation Notes</span>
                    <span className="font-mono text-xs text-amber-400">1 review</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-stone-800 mt-8 flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-neutral-400 uppercase block font-semibold">Active Integrity Verdict</span>
                  <span className="font-serif text-xl text-white">Grounded & Defensive</span>
                </div>
                <button 
                  onClick={() => alert("Grounding catalog updated. All files match current regulatory updates (v2.6).")}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-white rounded-full text-[11px] font-semibold uppercase tracking-wider transition-colors focus:outline-none cursor-pointer"
                >
                  Refresh Catalog
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Section 4 — Compliance score */}
      <section id="score-section" className="py-20 md:py-28 bg-[var(--color-bg-secondary)] px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-3xl mb-16">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--color-text-muted)] block mb-3">The Intelligence Metric</span>
            <h2 className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[var(--color-text-primary)] leading-tight">
              A single number, <span className="italic font-normal">deeply earned.</span>
            </h2>
            <p className="mt-4 text-base md:text-lg text-[var(--color-text-secondary)]">
              Not a vague risk guess. A weighted composite of tone bias, statutory safety, policy alignment, and tribunal precedents. Adjust the parameters below to see the composite calculation update in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left sliders */}
            <div className="lg:col-span-7 space-y-8 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-8 shadow-sm">
              <div>
                <h3 className="font-serif text-2xl text-[var(--color-text-primary)] mb-6">Interactive Recalculation Engine</h3>
                <p className="text-xs text-[var(--color-text-secondary)] mb-6 leading-relaxed">
                  Compliance officers can tweak policy alignment sensitivities. Try moving the sliders to see how tone shifts the defensive index.
                </p>
              </div>

              {/* Slider 1 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[var(--color-text-primary)]">Tone Score (Safety from Bias)</span>
                  <span className="font-mono text-stone-700 font-bold">{toneScore}%</span>
                </div>
                <input 
                  type="range" 
                  min="50" 
                  max="100" 
                  value={toneScore}
                  onChange={(e) => setToneScore(Number(e.target.value))}
                  className="w-full h-1 bg-[var(--color-bg-primary)] rounded-lg appearance-none cursor-pointer accent-stone-800"
                />
                <p className="text-[10px] text-[var(--color-text-muted)]">Scores below 85% flag automatic warnings for HR review.</p>
              </div>

              {/* Slider 2 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[var(--color-text-primary)]">Evidence Grounding Level</span>
                  <span className="font-mono text-stone-700 font-bold">{evidenceCount} of 12 references</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="12" 
                  value={evidenceCount}
                  onChange={(e) => setEvidenceCount(Number(e.target.value))}
                  className="w-full h-1 bg-[var(--color-bg-primary)] rounded-lg appearance-none cursor-pointer accent-stone-800"
                />
                <p className="text-[10px] text-[var(--color-text-muted)]">Requires referencing company handbook policy and direct manager notes.</p>
              </div>

              {/* Slider 3 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[var(--color-text-primary)]">Precedent Match Certainty</span>
                  <span className="font-mono text-stone-700 font-bold">{precedentMatch}% matched</span>
                </div>
                <input 
                  type="range" 
                  min="40" 
                  max="100" 
                  value={precedentMatch}
                  onChange={(e) => setPrecedentMatch(Number(e.target.value))}
                  className="w-full h-1 bg-[var(--color-bg-primary)] rounded-lg appearance-none cursor-pointer accent-stone-800"
                />
                <p className="text-[10px] text-[var(--color-text-muted)]">Corresponds to tribunal records safety coefficients in employment law databases.</p>
              </div>
            </div>

            {/* Right Donut chart */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-72 h-72 flex items-center justify-center bg-[var(--color-surface-card)] rounded-full border border-[var(--color-border-subtle)] shadow-xl">
                
                {/* SVG circular donut chart */}
                <svg className="w-56 h-56 transform -rotate-90">
                  <circle
                    cx="112"
                    cy="112"
                    r="90"
                    className="stroke-[var(--color-bg-secondary)] fill-none stroke-[10]"
                  />
                  <motion.circle
                    cx="112"
                    cy="112"
                    r="90"
                    className="stroke-[var(--color-accent-safe)] fill-none stroke-[12] stroke-linecap-round"
                    initial={{ strokeDasharray: '565', strokeDashoffset: '565' }}
                    animate={{ strokeDashoffset: `${565 - (565 * overallScore) / 100}` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </svg>

                {/* Central statistics */}
                <div className="absolute text-center">
                  <motion.span 
                    id="composite-score-num"
                    key={overallScore}
                    initial={{ scale: 0.9, opacity: 0.8 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="font-serif text-7xl font-bold tracking-tight text-[var(--color-text-primary)]"
                  >
                    {overallScore}
                  </motion.span>
                  <p className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest mt-1">COMPLIANCE SCORE</p>
                  <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${overallScore >= 80 ? 'bg-emerald-50 text-[var(--color-accent-safe)]' : 'bg-amber-50 text-[var(--color-accent-warning)]'}`}>
                    {overallScore >= 80 ? 'Defensible to Send' : 'Revision Suggested'}
                  </span>
                </div>
              </div>

              {/* Details rows below */}
              <div className="mt-8 w-full max-w-sm space-y-3.5">
                <div className="flex justify-between text-xs py-2 border-b border-[var(--color-border-subtle)]">
                  <span className="text-[var(--color-text-secondary)]">Tone Index Score</span>
                  <span className="font-mono font-bold">{toneScore}%</span>
                </div>
                <div className="flex justify-between text-xs py-2 border-b border-[var(--color-border-subtle)]">
                  <span className="text-[var(--color-text-secondary)]">Evidence Coverage</span>
                  <span className="font-mono font-bold">{evidenceCount} references verified</span>
                </div>
                <div className="flex justify-between text-xs py-2 border-b border-[var(--color-border-subtle)]">
                  <span className="text-[var(--color-text-secondary)]">Precedent Alignment coefficient</span>
                  <span className="font-mono font-bold">{precedentMatch}% matched</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Section 5 — Source grounding / network graph */}
      <section id="grounding-section" className="py-20 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-3xl mb-16">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--color-text-muted)] block mb-3">Source Grounding</span>
            <h2 className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[var(--color-text-primary)] leading-tight">
              Every sentence, <span className="italic font-normal">connected to your</span> source of truth.
            </h2>
            <p className="mt-4 text-base md:text-lg text-[var(--color-text-secondary)]">
              Lexora maps every word in your draft back to concrete reference policies, manager guidelines, and federal statutes. Click on nodes in the interactive map below to query the indexed metadata.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Left: SVG Network Graph */}
            <div className="lg:col-span-7 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[380px]">
              <div className="text-xs font-semibold text-[var(--color-text-muted)] tracking-wider uppercase mb-4 flex items-center gap-2">
                <Network className="w-4 h-4 text-[var(--color-text-secondary)]" />
                <span>INTERACTIVE GROUNDING MAP</span>
              </div>

              {/* The SVG Network Diagram */}
              <div className="relative bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-subtle)] flex-grow overflow-hidden flex items-center justify-center p-4">
                <svg viewBox="0 0 500 360" className="w-full max-w-lg h-auto">
                  {/* Lines drawing themselves */}
                  {NETWORK_LINKS.map((link, i) => {
                    const sourceNode = NETWORK_NODES.find(n => n.id === link.source);
                    const targetNode = NETWORK_NODES.find(n => n.id === link.target);
                    if (!sourceNode || !targetNode) return null;
                    const isSelectedLink = selectedNodeId === targetNode.id || selectedNodeId === 'doc';
                    
                    return (
                      <motion.line
                        key={`link-${i}`}
                        x1={sourceNode.x}
                        y1={sourceNode.y}
                        x2={targetNode.x}
                        y2={targetNode.y}
                        stroke={isSelectedLink ? 'var(--color-text-primary)' : 'var(--color-border-subtle)'}
                        strokeWidth={isSelectedLink ? 1.5 : 0.8}
                        strokeDasharray="4 2"
                        className="transition-colors duration-300"
                        initial={{ strokeDashoffset: 0 }}
                        animate={{ strokeDashoffset: -20 }}
                        transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {NETWORK_NODES.map((node) => {
                    const isSelected = selectedNodeId === node.id;
                    const isDoc = node.type === 'document';
                    
                    return (
                      <g 
                        key={node.id} 
                        className="cursor-pointer"
                        onClick={() => setSelectedNodeId(node.id)}
                      >
                        {/* Outer pulsing ring for selected or core document */}
                        {(isSelected || isDoc) && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={isDoc ? 22 : 16}
                            fill="none"
                            stroke={isDoc ? '#7FB2FF' : 'var(--color-text-primary)'}
                            strokeWidth="1.5"
                            className="animate-ping opacity-25"
                          />
                        )}

                        {/* Solid Node circle */}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isDoc ? 14 : 10}
                          fill={isDoc ? 'var(--color-surface-dark)' : isSelected ? 'var(--color-text-primary)' : 'var(--color-surface-card)'}
                          stroke="var(--color-text-primary)"
                          strokeWidth="1.5"
                          className="transition-all duration-300 hover:scale-110"
                        />

                        {/* Node Label */}
                        <text
                          x={node.x}
                          y={node.y + (isDoc ? 26 : 22)}
                          textAnchor="middle"
                          className="font-sans text-[10px] font-semibold text-[var(--color-text-primary)] select-none uppercase tracking-wide fill-[var(--color-text-primary)]"
                        >
                          {node.id === 'doc' ? 'Draft' : node.id.split('-')[0]}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Legend floating */}
                <div className="absolute bottom-3 left-3 bg-[var(--color-surface-card)] px-3 py-2 rounded-lg border border-[var(--color-border-subtle)] text-[9px] font-semibold tracking-wider text-[var(--color-text-secondary)] space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-surface-dark)]"></span>
                    <span>HR DRAFT</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                    <span>STATUTE / LAW</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-accent-warning)]"></span>
                    <span>COMPANY HANDBOOK</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-[var(--color-text-muted)] tracking-wide mt-3 text-center">
                * Click on any node in the interactive graph above to inspect its metadata grounding and alignment rating on the right.
              </div>
            </div>

            {/* Right: Selected Node Details Card */}
            <div className="lg:col-span-5 bg-[var(--color-surface-dark)] text-neutral-300 rounded-2xl p-8 border border-stone-800 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex justify-between items-center pb-4 mb-6 border-b border-stone-800">
                  <span className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">GROUNDED EVIDENCE LOG</span>
                  <span className="text-xs text-[var(--color-accent-safe)] font-semibold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Indexed
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {selectedNodeId ? (
                    <motion.div
                      key={selectedNodeId}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <span className="inline-block text-[10px] tracking-widest font-bold text-indigo-400 uppercase bg-stone-900 border border-indigo-900 px-3 py-1 rounded-full">
                        {NODE_DETAILS[selectedNodeId]?.subtitle}
                      </span>
                      <h4 className="font-serif text-2xl text-white font-normal leading-snug">
                        {NODE_DETAILS[selectedNodeId]?.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-neutral-400">
                        {NODE_DETAILS[selectedNodeId]?.content}
                      </p>

                      <div className="bg-neutral-900 p-4 rounded-xl border border-stone-800 text-xs">
                        <span className="text-[10px] font-bold text-neutral-500 uppercase block mb-1">Index Diagnostics</span>
                        <span className="font-mono text-[var(--color-accent-safe)] font-medium">
                          {NODE_DETAILS[selectedNodeId]?.stats}
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="text-center py-20 text-neutral-500 text-sm">
                      Select a node in the graph map to review the audit trail logic database.
                    </div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-8 border-t border-stone-800 mt-8 flex flex-col gap-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-400">Handbook Search Index</span>
                  <span className="font-mono font-semibold text-white">7.4 matches/source cited</span>
                </div>
                <button 
                  onClick={() => alert("Searching whole handbook... 412 references indexed with 0 conflicts found.")}
                  className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 border border-stone-800 rounded-full text-xs font-semibold uppercase tracking-wider text-white transition-all cursor-pointer"
                >
                  Verify Compliance Index
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Section 6 — Evidence cards */}
      <section id="evidence-section" className="py-20 md:py-28 bg-[var(--color-bg-secondary)] px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-3xl mb-16">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--color-text-muted)] block mb-3">Traceable Citation</span>
            <h2 className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[var(--color-text-primary)] leading-tight">
              Grounded, <span className="italic font-normal">never guessed.</span>
            </h2>
            <p className="mt-4 text-base md:text-lg text-[var(--color-text-secondary)]">
              Lexora rejects raw text suggestions. Every rewrite is generated only by strict alignment constraints, linked to the definitive corporate governance references.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Policy §4.2", subtitle: "Employee Redundancies", desc: "Outlines specific prioritization guidelines and layoff consultation pools.", icon: BookOpen },
              { title: "Manager Note — Q3", subtitle: "Performance Plans", desc: "Direct guidance issued by department leads specifying improvement steps.", icon: FileText },
              { title: "Review — Q1", subtitle: "Official Annual Review", desc: "Signed and approved performance ratings saved in HR database records.", icon: CheckCircle2 },
              { title: "Employment Act 1996", subtitle: "Notice Entitlements", desc: "Statutory notice schedule calculations protecting employment rights.", icon: Shield },
            ].map((card, i) => {
              const IconComp = card.icon;
              return (
                <motion.div
                  key={i}
                  id={`evidence-card-${i}`}
                  whileHover={{ y: -6 }}
                  className="bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-6 shadow-sm flex flex-col justify-between cursor-pointer group hover:shadow-md transition-all"
                  onClick={() => alert(`Reviewing grounding artifact: "${card.title}" - linked successfully with zero warnings.`)}
                >
                  <div>
                    <div className="w-10 h-10 rounded-full bg-[var(--color-bg-primary)] flex items-center justify-center text-[var(--color-text-primary)] mb-5 group-hover:bg-[var(--color-text-primary)] group-hover:text-white transition-colors">
                      <IconComp className="w-5 h-5 stroke-[1.5]" />
                    </div>
                    <span className="text-[11px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider block mb-1">Source {i+1}</span>
                    <h4 className="font-serif text-xl text-[var(--color-text-primary)] font-normal mb-2">{card.title}</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed mb-4">{card.desc}</p>
                  </div>
                  <span className="text-[10px] font-semibold text-neutral-400 group-hover:text-[var(--color-text-primary)] transition-colors flex items-center gap-1 mt-4">
                    <span>View Grounding</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Section 7 — Risk resolution */}
      <section id="resolution-section" className="py-20 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-3xl mb-16">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--color-text-muted)] block mb-3">Live Compliance Review</span>
            <h2 className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[var(--color-text-primary)] leading-tight">
              See risk melt away, <span className="italic font-normal">line by line.</span>
            </h2>
            <p className="mt-4 text-base md:text-lg text-[var(--color-text-secondary)]">
              Watch Lexora resolve draft notice risks and language biases interactively. Press the resolution action trigger below to watch the draft safely transform.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Left: Document Review Window */}
            <div className="lg:col-span-8 bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center pb-4 mb-6 border-b border-[var(--color-border-subtle)]">
                  <span className="text-[10px] font-bold tracking-widest text-[var(--color-text-muted)] uppercase">DOCUMENT DRAFT — TERMINATION SUMMARY LETTER</span>
                  <span className="text-[10px] font-bold tracking-widest text-neutral-500 uppercase">Page 1 of 1</span>
                </div>

                {/* Animated letter lines */}
                <div className="font-serif text-[18px] md:text-[20px] leading-relaxed text-[var(--color-text-primary)] space-y-6">
                  <p className="text-sm font-sans text-neutral-400 mb-6">Subject: Strictly Private & Confidential</p>
                  
                  <p>
                    "We are writing to confirm that following our restructuring review, your employment position is 
                    <span className={`px-1 py-0.5 rounded transition-colors duration-500 ${risksResolved >= 1 ? 'bg-emerald-50 text-emerald-800 border-b-2 border-emerald-500' : 'bg-red-50 text-red-800 border-b-2 border-red-500'}`}>
                      {risksResolved >= 1 ? 'redundant under our reorganizational policy schedule' : 'terminated immediately owing to layoffs'}
                    </span>
                    ."
                  </p>

                  <p>
                    "According to your terms, you are 
                    <span className={`px-1 py-0.5 rounded transition-colors duration-500 ${risksResolved >= 2 ? 'bg-emerald-50 text-emerald-800 border-b-2 border-emerald-500' : 'bg-amber-50 text-amber-800 border-b-2 border-amber-500'}`}>
                      {risksResolved >= 2 ? 'entitled to a statutory consultation notice period of one month with standard outplacement coaching' : 'required to sign this severance form to release any future employment litigation rights'}
                    </span>
                    ."
                  </p>

                  <p>
                    "We wish you well in your future professional endeavors and will 
                    <span className={`px-1 py-0.5 rounded transition-colors duration-500 ${risksResolved >= 3 ? 'bg-emerald-50 text-emerald-800 border-b-2 border-emerald-500' : 'bg-amber-50 text-amber-800 border-b-2 border-amber-500'}`}>
                      {risksResolved >= 3 ? 'issue a certified professional reference pursuant to Handbook Schedule 12' : 'issue a standard neutral reference only upon receipt of your waiver signoff'}
                    </span>
                    ."
                  </p>
                </div>
              </div>

              {/* Action trigger button */}
              <div className="mt-12 pt-6 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row gap-4 justify-between items-center">
                <p className="text-xs text-[var(--color-text-secondary)] italic">
                  {risksResolved === 3 
                    ? "✓ Draft fully secured and sanitized. 0 risks remaining." 
                    : `Currently displaying ${3 - risksResolved} policy risks in draft.`}
                </p>
                
                <button 
                  id="btn-resolve-risk"
                  onClick={handleResolveRiskStep}
                  disabled={isResolvingTransition}
                  className="px-6 py-3 bg-[var(--color-surface-dark)] hover:bg-neutral-800 disabled:opacity-50 text-white rounded-full text-xs font-semibold uppercase tracking-wider transition-all transform hover:scale-[1.02] flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResolvingTransition ? 'animate-spin' : ''}`} />
                  <span>{risksResolved === 3 ? "Reset Simulation" : `Resolve Next Risk (${risksResolved + 1}/3) →`}</span>
                </button>
              </div>
            </div>

            {/* Right: Live Risk stats */}
            <div className="lg:col-span-4 bg-[var(--color-surface-dark)] border border-stone-800 text-neutral-300 rounded-2xl p-8 flex flex-col justify-between shadow-xl">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">REAL-TIME TELEMETRY</span>
                
                <div className="mt-8 space-y-6">
                  {/* Stat 1 */}
                  <div className="flex justify-between items-center pb-3 border-b border-stone-800">
                    <span className="text-xs text-neutral-400 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent-critical)]"></span>
                      Critical Notice Risks
                    </span>
                    <span className="font-mono text-lg font-bold text-white">
                      {risksResolved >= 1 ? '0' : '1'}
                    </span>
                  </div>

                  {/* Stat 2 */}
                  <div className="flex justify-between items-center pb-3 border-b border-stone-800">
                    <span className="text-xs text-neutral-400 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent-warning)]"></span>
                      Warning Bias Phrasing
                    </span>
                    <span className="font-mono text-lg font-bold text-white">
                      {risksResolved >= 2 ? (risksResolved >= 3 ? '0' : '1') : '2'}
                    </span>
                  </div>

                  {/* Stat 3 */}
                  <div className="flex justify-between items-center pb-3 border-b border-stone-800">
                    <span className="text-xs text-neutral-400 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent-safe)]"></span>
                      Resolved Passages
                    </span>
                    <span className="font-mono text-lg font-bold text-[var(--color-accent-safe)]">
                      {risksResolved} of 3
                    </span>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-stone-900 border border-stone-800 rounded-xl">
                  <span className="text-[9px] text-neutral-500 uppercase block font-semibold mb-1">Confidence rating</span>
                  <span className="font-serif text-2xl text-white font-normal block">
                    {risksResolved === 0 && "54% (Unsafe)"}
                    {risksResolved === 1 && "71% (Caution)"}
                    {risksResolved === 2 && "88% (Adequate)"}
                    {risksResolved === 3 && "98% (Premium)"}
                  </span>
                </div>
              </div>

              <div className="pt-8 border-t border-stone-800 mt-8 text-center text-xs text-neutral-400">
                Grounded on Employment Rights Act §86 notice parameters
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Section 8 — Audit trail */}
      <section id="audit-section" className="py-20 md:py-28 bg-[var(--color-bg-secondary)] px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="max-w-3xl mb-12">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--color-text-muted)] block mb-3">Immutable Ledger</span>
            <h2 className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[var(--color-text-primary)] leading-tight">
              Every decision, <span className="italic font-normal">provable.</span>
            </h2>
            <p className="mt-4 text-base md:text-lg text-[var(--color-text-secondary)]">
              Lexora builds a secure audit trail of changes made to document copy. Defend your legal posture at tribunal review by proving the grounding logic for every single word change.
            </p>
          </div>

          {/* Interactive Search & Filters Table */}
          <div className="bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)] rounded-2xl p-6 md:p-8 shadow-sm">
            
            {/* Header controls */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between pb-6 mb-6 border-b border-[var(--color-border-subtle)]">
              
              {/* Search Bar */}
              <div className="relative w-full md:max-w-sm">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                <input 
                  type="text" 
                  placeholder="Search decisions or event logs..." 
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-full bg-[var(--color-bg-primary)] border border-[var(--color-border-subtle)] focus:outline-none focus:ring-1 focus:ring-stone-600"
                />
              </div>

              {/* Status Filters */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mr-2 hidden sm:inline">Filter:</span>
                {(['all', 'critical', 'warning', 'completed'] as const).map((filter) => (
                  <button
                    key={filter}
                    id={`btn-filter-${filter}`}
                    onClick={() => setAuditFilter(filter)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase transition-colors focus:outline-none cursor-pointer ${auditFilter === filter ? 'bg-[var(--color-surface-dark)] text-white' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'}`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              {/* Export button */}
              <button 
                id="btn-export-audit"
                onClick={handleExportAudit}
                disabled={exporting}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-full text-xs font-semibold uppercase tracking-wider transition-all focus:outline-none cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{exporting ? "Compiling PDF..." : "Export Defensible Trail"}</span>
              </button>
            </div>

            {/* Export success animation message */}
            <AnimatePresence>
              {exportSuccess && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <div>
                    <span className="font-bold block">Document Export Success</span>
                    <span>An offline-defensible PDF packet containing full source-grounding metadata links has been generated locally.</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* The Timeline Table list */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[var(--color-border-subtle)] text-[10px] font-bold tracking-widest text-[var(--color-text-muted)] uppercase">
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-4">Event</th>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Grounded Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-subtle)]">
                  <AnimatePresence mode="popLayout">
                    {filteredAuditItems.length > 0 ? (
                      filteredAuditItems.map((item) => (
                        <motion.tr 
                          key={item.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-xs hover:bg-[var(--color-bg-primary)]/50 transition-colors"
                        >
                          {/* Status cell */}
                          <td className="py-4 px-2">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                              item.status === 'critical' ? 'bg-red-50 text-[var(--color-accent-critical)]' : 
                              item.status === 'warning' ? 'bg-amber-50 text-[var(--color-accent-warning)]' : 
                              'bg-emerald-50 text-[var(--color-accent-safe)]'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                item.status === 'critical' ? 'bg-[var(--color-accent-critical)]' : 
                                item.status === 'warning' ? 'bg-[var(--color-accent-warning)]' : 
                                'bg-[var(--color-accent-safe)]'
                              }`}></span>
                              {item.status}
                            </span>
                          </td>

                          {/* Event Cell */}
                          <td className="py-4 px-4 font-semibold text-[var(--color-text-primary)]">
                            {item.event}
                          </td>

                          {/* Time cell */}
                          <td className="py-4 px-4 font-mono text-[var(--color-text-muted)]">
                            {item.timestamp}
                          </td>

                          {/* Details cell */}
                          <td className="py-4 px-4 text-[var(--color-text-secondary)] max-w-sm leading-relaxed">
                            {item.details}
                          </td>
                        </motion.tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-xs text-[var(--color-text-muted)] font-medium">
                          No audit entries found matching search query.
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--color-border-subtle)] flex justify-between items-center text-[10px] text-[var(--color-text-muted)]">
              <span>LEXORA AUDIT RECORD KEY: #7A3127FA</span>
              <span>All changes backed up to immutable local storage</span>
            </div>
          </div>

        </div>
      </section>

      {/* Section 9 — Final CTA */}
      <section id="final-cta-section" className="py-24 md:py-32 bg-[var(--color-surface-dark)] text-neutral-300 relative overflow-hidden px-6 text-center">
        {/* Background ambient light */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-indigo-500 opacity-10 blur-3xl pointer-events-none"></div>

        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[11px] uppercase tracking-widest font-bold text-neutral-400 block mb-3">Immediate Adoption</span>
          
          {/* Headline with serif italic */}
          <h2 className="font-serif text-4xl md:text-6xl font-normal text-white tracking-tight leading-tight max-w-3xl mx-auto">
            Send with <span className="italic font-normal">confidence.</span>
          </h2>
          
          <p className="mt-6 text-sm md:text-base text-neutral-400 max-w-xl mx-auto leading-relaxed">
            Join the People and Legal leaders getting early access to Lexora — the AI layer that reviews every letter, PIP, offer, and policy before it goes out.
          </p>

          <div className="mt-10 max-w-md mx-auto">
            <form onSubmit={handleWaitlistSubmit} className="flex flex-col sm:flex-row gap-2.5 p-1.5 bg-neutral-900 border border-stone-800 rounded-full">
              <input 
                id="cta-email-input"
                type="email" 
                placeholder="you@company.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-grow px-5 py-3 text-sm rounded-full bg-transparent text-white focus:outline-none placeholder-neutral-500 border-none disabled:opacity-50"
                required
                disabled={waitlistStatus === 'submitting'}
              />
              <button 
                id="cta-btn-submit"
                type="submit"
                disabled={waitlistStatus === 'submitting'}
                className="px-6 py-3 bg-white text-neutral-900 hover:bg-neutral-100 disabled:opacity-50 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
              >
                {waitlistStatus === 'submitting' ? (
                  <>
                    <span className="w-3 h-3 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin"></span>
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Join the waitlist →</span>
                )}
              </button>
            </form>

            {/* Notification messages */}
            <AnimatePresence mode="wait">
              {waitlistStatus === 'success' && (
                <motion.p 
                  initial={{ opacity: 0, y: 5 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0 }}
                  className="text-xs text-emerald-400 font-medium mt-3"
                >
                  ✓ Registered! We have logged <span className="underline">{registeredEmail}</span> for priority access.
                </motion.p>
              )}
              {waitlistStatus === 'error' && (
                <motion.p 
                  initial={{ opacity: 0, y: 5 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0 }}
                  className="text-xs text-[var(--color-accent-critical)] font-medium mt-3"
                >
                  ⚠ Please enter a valid company email address.
                </motion.p>
              )}
            </AnimatePresence>

            <p className="mt-4 text-xs text-neutral-500 italic">
              Founding members get lifetime discounted pricing and a direct line to the product design team.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="landing-footer" className="bg-[var(--color-bg-secondary)] border-t border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10">
          
          {/* Logo brand info */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 stroke-[var(--color-text-primary)] fill-none stroke-[1.5]" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="font-sans font-bold tracking-[0.2em] text-sm uppercase text-[var(--color-text-primary)]">Lexora</span>
            </div>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed max-w-sm">
              The compliance intelligence layer for AI-native HR teams. Grounded. Cited. Auditable.
            </p>
          </div>

          {/* Nav columns */}
          <div className="md:col-span-7 grid grid-cols-3 gap-6">
            <div className="space-y-3">
              <h5 className="text-[10px] font-bold tracking-widest text-[var(--color-text-primary)] uppercase">Product</h5>
              <ul className="space-y-2 text-xs">
                <li><a href="#pipeline-section" className="hover:text-[var(--color-text-primary)] transition-colors">Intelligence</a></li>
                <li><a href="#resolution-section" className="hover:text-[var(--color-text-primary)] transition-colors">Practice</a></li>
                <li><a href="#score-section" className="hover:text-[var(--color-text-primary)] transition-colors">Resources</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h5 className="text-[10px] font-bold tracking-widest text-[var(--color-text-primary)] uppercase">Company</h5>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => alert("Lexora is a modern HR compliance startup built on 100% legal grounding indices.")} className="hover:text-[var(--color-text-primary)] transition-colors focus:outline-none">About</button></li>
                <li><button onClick={() => alert("Join our remote-first team! We are looking for compliance engineers.")} className="hover:text-[var(--color-text-primary)] transition-colors focus:outline-none">Careers</button></li>
                <li><button onClick={onNavigateToFeedback} className="hover:text-[var(--color-text-primary)] transition-colors focus:outline-none text-left">Contact</button></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h5 className="text-[10px] font-bold tracking-widest text-[var(--color-text-primary)] uppercase">Legal</h5>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => alert("Privacy policy: Your HR data stays isolated in encrypted sandboxes.")} className="hover:text-[var(--color-text-primary)] transition-colors focus:outline-none">Privacy</button></li>
                <li><button onClick={() => alert("Standard SaaS license terms apply.")} className="hover:text-[var(--color-text-primary)] transition-colors focus:outline-none">Terms</button></li>
                <li><button onClick={() => alert("SOC2 Type II certified infrastructure.")} className="hover:text-[var(--color-text-primary)] transition-colors focus:outline-none">Security</button></li>
              </ul>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="max-w-7xl mx-auto pt-8 mt-12 border-t border-[var(--color-border-subtle)] text-center sm:flex sm:justify-between sm:items-center text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">
          <span>© 2026 Lexora Technologies Inc. All rights reserved.</span>
          <span className="block sm:mt-0 mt-2">Crafted with precision for modern HR teams</span>
        </div>
      </footer>
    </div>
  );
}
