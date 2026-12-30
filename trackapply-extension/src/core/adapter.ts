// ==============================================================================
// TrackApply Extension - Contrato de Adapter por plataforma de vagas
// ==============================================================================

import type { JobCapturePayload, JobSource } from '../types';

export interface ActionsMountTarget {
  container: HTMLElement;
  insertBefore?: Element | null;
  applyFlexLayout?: boolean;
}

export interface JobSiteAdapter {
  readonly source: JobSource;
  readonly displayName: string;
  isChallengeOrBlockedPage(): boolean;
  getCanonicalJobUrl(): string | null;
  extractJobData(canonicalUrl: string): JobCapturePayload | null;
  findActionsMountTarget(): ActionsMountTarget | null;
}
