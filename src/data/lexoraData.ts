/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuditTrailItem, SourceNode, NetworkLink } from '../types';

export const INITIAL_AUDIT_TRAIL: AuditTrailItem[] = [
  {
    id: 'evt-1',
    event: 'Draft uploaded',
    timestamp: '14:32:10',
    status: 'completed',
    details: 'Draft document "Termination_PIP_Summary.docx" uploaded by HR Specialist.'
  },
  {
    id: 'evt-2',
    event: 'Risk flagged — line 4',
    timestamp: '14:32:11',
    status: 'critical',
    details: 'Flagged word "redundancy" used outside of the formal consultation window, risking direct tribunal appeal.'
  },
  {
    id: 'evt-3',
    event: 'Suggested rewrite accepted',
    timestamp: '14:34:02',
    status: 'safe',
    details: 'Accepted Lexora rewrite clarifying contractual consultation dates instead of immediate termination.'
  },
  {
    id: 'evt-4',
    event: 'Policy §4.2 cited',
    timestamp: '14:34:03',
    status: 'safe',
    details: 'Grounded and linked to Employee Handbook Section 4.2 (Redundancy Consultation Procedures).'
  },
  {
    id: 'evt-5',
    event: 'Legal review approved',
    timestamp: '14:35:15',
    status: 'completed',
    details: 'Automated policy alignment threshold met (96% overall rating). Document marked as defensible.'
  },
  {
    id: 'evt-6',
    event: 'Sent to recipient',
    timestamp: '14:38:00',
    status: 'completed',
    details: 'Document securely signed off and integrated with Workday API for dispatch.'
  },
];

export const PIPELINE_STEPS = [
  {
    id: '01',
    name: 'Upload',
    title: 'Secure Document Intake',
    description: 'Upload any PDF, Word, or plain text draft. Documents are encrypted and ingested into a private, isolated runtime sandbox.',
    statLabel: 'Processing speed',
    statVal: '0.4s average',
    evidence: [
      'Encrypted transit via TLS 1.3',
      'Format parsers for docx, pdf, txt, and rtf',
      'Data redaction: PII automatically masked',
    ],
  },
  {
    id: '02',
    name: 'Intake',
    title: 'Contextual Ingestion',
    description: 'Lexora reads the draft to understand the relationship between actors, matching historical case records with company policy boundaries.',
    statLabel: 'Parsing depth',
    statVal: '14 distinct vectors',
    evidence: [
      'Actor mapping (employee, manager, witness)',
      'Entity recognition & timeline parsing',
      'Jurisdiction locked (e.g. England & Wales)',
    ],
  },
  {
    id: '03',
    name: 'Analysis',
    title: 'Risk & Tone Assessment',
    description: 'The draft is processed through compliance layers, identifying ambiguous language, implicit bias, and clauses vulnerable to tribunal challenges.',
    statLabel: 'Risk categories',
    statVal: '42 rules scanned',
    evidence: [
      'Discrimination & gender-bias alerts',
      'Unfair dismissal trigger identification',
      'Constructive dismissal sentiment scoring',
    ],
  },
  {
    id: '04',
    name: 'Evidence',
    title: 'Source Grounding',
    description: 'Every flagged risk is cross-referenced with your corporate handbook, employment statutes, and relevant regional legal precedents.',
    statLabel: 'Citation lookup',
    statVal: '< 1.1s retrieval',
    evidence: [
      'Direct linking to Employee Handbook §4.2',
      'Precedent matching from Employment Appeals Tribunals',
      'Statutory mapping to Employment Rights Act 1996',
    ],
  },
  {
    id: '05',
    name: 'Outcome',
    title: 'Optimized Defensible Copy',
    description: 'Get an on-brand, fully compliant rewrite that achieves your operational HR goals while remaining legally cited and auditable.',
    statLabel: 'Acceptance rate',
    statVal: '94.2% approved',
    evidence: [
      'Grounded rewrites (never hallucinated)',
      'Side-by-side compliance audit trail',
      'Instant exporting to workspace systems',
    ],
  }
];

export const NETWORK_NODES: SourceNode[] = [
  { id: 'doc', label: 'HR Draft Document', type: 'document', x: 250, y: 180 },
  { id: 'statute-1', label: 'Employment Rights Act 1996', type: 'statute', x: 100, y: 70 },
  { id: 'statute-2', label: 'Equality Act 2010', type: 'statute', x: 120, y: 280 },
  { id: 'policy-42', label: 'Company Policy §4.2 (Layoffs)', type: 'policy', x: 400, y: 80 },
  { id: 'policy-12', label: 'Standard Disciplinary Code §1.2', type: 'policy', x: 380, y: 260 },
  { id: 'notes', label: 'Q3 Restructuring Memo', type: 'evidence', x: 250, y: 50 },
  { id: 'precedent', label: 'EAT Appeal Precedent #2408', type: 'evidence', x: 250, y: 310 },
];

export const NETWORK_LINKS: NetworkLink[] = [
  { source: 'doc', target: 'statute-1' },
  { source: 'doc', target: 'statute-2' },
  { source: 'doc', target: 'policy-42' },
  { source: 'doc', target: 'policy-12' },
  { source: 'doc', target: 'notes' },
  { source: 'doc', target: 'precedent' },
];

export const NODE_DETAILS: Record<string, { title: string; subtitle: string; content: string; stats: string }> = {
  'doc': {
    title: 'HR Draft Document',
    subtitle: 'Active PIP & Restructure Draft',
    content: 'Reviewing a termination settlement package ahead of the statutory board consultation date. Highlighted phrases are being tested for legal exposure.',
    stats: '6 critical warnings, 3 resolved'
  },
  'statute-1': {
    title: 'Employment Rights Act 1996',
    subtitle: 'Section 86 (Rights to Notice of Termination)',
    content: 'Requires minimum statutory notice period of 1 week for each year of continuous service. Standard HR drafts frequently overlook continuous-service calculations.',
    stats: 'Statutory minimum check: Passed'
  },
  'statute-2': {
    title: 'Equality Act 2010',
    subtitle: 'Section 15 (Discrimination arising from disability)',
    content: 'Protects employees from unfavourable treatment because of something arising in consequence of their disability, including PIP attendance clauses.',
    stats: 'Tone & language bias scan: Safe'
  },
  'policy-42': {
    title: 'Company Policy §4.2',
    subtitle: 'Employee Handbook: Layoff & Restructure Procedures',
    content: 'Outlines company-approved priority pools, notice frameworks, and transitional career coaching packages. Ensures internal alignment.',
    stats: 'Grounded alignment: 100% matched'
  },
  'policy-12': {
    title: 'Disciplinary Code §1.2',
    subtitle: 'Company Conduct & Appeal Rights',
    content: 'Mandates specific timeline steps for hearing notifications, union representation rights, and secondary grievance procedures.',
    stats: 'Procedural mapping: Complete'
  },
  'notes': {
    title: 'Q3 Restructuring Memo',
    subtitle: 'Signed Executive Alignment Guidelines',
    content: 'Specifies target business restructuring targets and timelines. Cross-referencing to confirm document does not contradict corporate strategies.',
    stats: 'Policy context: Aligned'
  },
  'precedent': {
    title: 'EAT Appeal Precedent #2408',
    subtitle: 'Vance v. British Airways plc [2021]',
    content: 'Critical case defining constructive dismissal boundaries regarding notice period negotiations via email. Restrains loose conversational language.',
    stats: 'Common law protection: Active'
  },
};
