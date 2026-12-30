// ==============================================================================
// TrackApply Extension - Content Script Entrypoint (Multi-provider)
// ==============================================================================
// Seleciona o adapter adequado pelo hostname da página:
// - linkedin.com/jobs/* → linkedinAdapter
// - br.indeed.com/*     → indeedAdapter
// ==============================================================================

import type { JobSiteAdapter } from './core/adapter';
import { createCaptureController } from './core/capture-ui';
import { indeedAdapter } from './providers/indeed';
import { linkedinAdapter } from './providers/linkedin';

function resolveAdapter(hostname: string): JobSiteAdapter | null {
  const host = hostname.toLowerCase();
  if (host === 'br.indeed.com') {
    return indeedAdapter;
  }
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) {
    return linkedinAdapter;
  }
  return null;
}

const adapter = resolveAdapter(window.location.hostname);
if (adapter) {
  const controller = createCaptureController(adapter);
  controller.start();
}
