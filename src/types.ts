/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PageView = 'landing' | 'feedback';

export interface AuditTrailItem {
  id: string;
  event: string;
  timestamp: string;
  status: 'safe' | 'warning' | 'critical' | 'completed';
  details: string;
}

export interface FeedbackSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  timestamp: string;
}

export interface SourceNode {
  id: string;
  label: string;
  type: 'statute' | 'policy' | 'document' | 'evidence';
  x: number;
  y: number;
}

export interface NetworkLink {
  source: string;
  target: string;
}

export interface ComplianceComponent {
  name: string;
  value: number;
  type: 'safe' | 'warning' | 'critical';
  details: string;
}
