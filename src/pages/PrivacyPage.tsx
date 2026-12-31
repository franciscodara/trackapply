import React from 'react'
import { Link } from 'react-router-dom'
import { Shield, ArrowLeft } from 'lucide-react'
import { GitHubIcon, GITHUB_REPO_URL } from '../components/common/GitHubIcon'

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section className="mb-10">
    <h2 className="text-xl font-bold text-white mb-4 pb-2 border-b border-slate-800">
      {title}
    </h2>
    <div className="space-y-3 text-slate-300 leading-relaxed">{children}</div>
  </section>
)

export const PrivacyPage: React.FC = () => {
  const lastUpdated = 'December 18, 2026'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo-icon.png" alt="TrackApply" className="w-8 h-8 object-contain" />
            <span className="text-xl font-bold text-white tracking-tight">TrackApply</span>
          </div>
          <Link
            to="/auth"
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to App
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Title */}
        <div className="flex items-start gap-4 mb-12">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600/20 to-indigo-700/20 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-violet-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Privacy Policy
            </h1>
            <p className="text-slate-400 text-sm">
              Last updated: {lastUpdated} · Effective immediately
            </p>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
          <Section title="1. Introduction">
            <p>
              TrackApply ("we", "our", or "us") operates the TrackApply web
              application available at{' '}
              <a
                href="https://trackapply-zeta.vercel.app"
                className="text-violet-400 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://trackapply-zeta.vercel.app
              </a>{' '}
              and the TrackApply Chrome/Edge browser extension (collectively,
              the "Service").
            </p>
            <p>
              This Privacy Policy explains what information we collect, how we
              use it, and the choices you have regarding your data. By using our
              Service, you agree to the practices described herein.
            </p>
          </Section>

          <Section title="2. Information We Collect">
            <p className="font-semibold text-white">
              2.1 Account Information
            </p>
            <p>
              When you create an account, we collect your <strong>email
              address</strong> and optionally your <strong>full name</strong>.
              Passwords are never stored in plain text; authentication is handled
              securely via Supabase Auth (using bcrypt hashing or magic-link
              email tokens).
            </p>

            <p className="font-semibold text-white mt-4">
              2.2 Job Application Data
            </p>
            <p>
              The TrackApply browser extension reads publicly visible information
              from supported job pages — LinkedIn (
              <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded">
                linkedin.com/jobs/
              </code>{' '}
              and{' '}
              <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded">
                linkedin.com/in/
              </code>
              ) and Indeed Brazil (
              <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded">
                br.indeed.com
              </code>
              ) — <strong>only when you explicitly click the TrackApply capture
              button</strong>. The data captured includes:
            </p>
            <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
              <li>Job title, company name, and location</li>
              <li>Employment type (remote / hybrid / on-site) and salary range (when displayed)</li>
              <li>Job description text</li>
              <li>Recruiter profile name (when visiting a recruiter's page on LinkedIn)</li>
              <li>Required skills extracted from the job description</li>
            </ul>
            <p className="text-sm text-slate-400">
              We do not read private messages, connection lists, or any other
              data beyond publicly accessible job/profile pages on supported platforms.
            </p>

            <p className="font-semibold text-white mt-4">
              2.3 Skills and Profile Data
            </p>
            <p>
              You may voluntarily add technical and soft skills to your profile.
              This data is used solely to calculate a "Match %" score between
              your skills and captured job requirements.
            </p>

            <p className="font-semibold text-white mt-4">
              2.4 Authentication Tokens
            </p>
            <p>
              The extension stores a short-lived <strong>JWT access token</strong>{' '}
              in the browser's{' '}
              <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded">
                chrome.storage.local
              </code>{' '}
              (isolated to the extension, inaccessible to web pages) to
              authenticate API requests. Tokens expire automatically and are
              deleted when you sign out.
            </p>

            <p className="font-semibold text-white mt-4">
              2.5 Usage Data
            </p>
            <p>
              We do <strong>not</strong> collect analytics, telemetry, crash
              reports, or browsing history. We do not use third-party advertising
              or tracking SDKs.
            </p>
          </Section>

          <Section title="3. How We Use Your Information">
            <ul className="list-disc list-inside space-y-2 text-sm ml-4">
              <li>
                To provide and maintain the Service (Kanban board, job tracking,
                skill matching)
              </li>
              <li>
                To authenticate you securely across the web app and the browser
                extension
              </li>
              <li>
                To synchronize job data you capture from LinkedIn or Indeed Brazil
                to your personal Kanban board
              </li>
              <li>
                To calculate Match % scores between your skills and job
                requirements
              </li>
              <li>To respond to your support requests</li>
            </ul>
            <p className="mt-3">
              We <strong>do not</strong> sell, rent, or share your personal data
              with third parties for marketing or advertising purposes.
            </p>
          </Section>

          <Section title="4. Data Storage and Security">
            <p>
              All user data is stored in{' '}
              <a
                href="https://supabase.com"
                className="text-violet-400 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Supabase
              </a>
              , a hosted PostgreSQL database service with Row Level Security
              (RLS) enabled. RLS policies ensure that each user can only access
              their own data — no user can read, modify, or delete another
              user's records.
            </p>
            <p>
              All data is transmitted over encrypted HTTPS connections. The web
              application is hosted on{' '}
              <a
                href="https://vercel.com"
                className="text-violet-400 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Vercel
              </a>
              , which provides DDoS protection and automatic TLS certificates.
            </p>
            <p>
              While we implement industry-standard security measures, no method
              of electronic storage is 100% secure. We encourage you to use a
              strong, unique password for your account.
            </p>
          </Section>

          <Section title="5. Browser Extension Permissions">
            <p>
              The TrackApply extension requests only the minimum permissions
              necessary to function:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse mt-2">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-700">
                    <th className="py-2 pr-6 font-semibold">Permission</th>
                    <th className="py-2 font-semibold">Why it's needed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {[
                    {
                      perm: 'storage',
                      reason:
                        'Store your JWT auth token locally so you stay logged in between sessions',
                    },
                    {
                      perm: 'host: www.linkedin.com',
                      reason:
                        'Required to inject the capture button and read visible job/profile data on LinkedIn pages',
                    },
                    {
                      perm: 'host: br.indeed.com',
                      reason:
                        'Required to inject the capture button and read visible job data on Indeed Brazil pages',
                    },
                  ].map(({ perm, reason }) => (
                    <tr key={perm}>
                      <td className="py-2 pr-6">
                        <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-violet-300">
                          {perm}
                        </code>
                      </td>
                      <td className="py-2 text-slate-400">{reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="6. Data Retention and Deletion">
            <p>
              Your data is retained as long as your account is active. You may
              delete individual job applications at any time from within the app.
            </p>
            <p>
              To request complete deletion of your account and all associated
              data, please contact us at the email below. We will process your
              request within 30 days.
            </p>
          </Section>

          <Section title="7. Children's Privacy">
            <p>
              The Service is not directed to individuals under the age of 16. We
              do not knowingly collect personal information from children. If you
              believe we have inadvertently collected such data, please contact
              us and we will promptly delete it.
            </p>
          </Section>

          <Section title="8. Changes to This Policy">
            <p>
              We may update this Privacy Policy from time to time. When we do,
              we will update the "Last updated" date at the top of this page. We
              encourage you to review this page periodically. Continued use of
              the Service after changes constitutes acceptance of the updated
              policy.
            </p>
          </Section>

          <Section title="9. Donations and Payments">
            <p>
              TrackApply is free to use. Donations are optional one-time payments processed by
              Stripe. We never see or store your card number; Stripe shares with us only the
              confirmation of payment, the amount and a payment identifier, which we keep to grant
              and renew your donor badge (valid for 13 months) and for accounting purposes.
            </p>
          </Section>

          <Section title="10. Business Transfers">
            <p>
              If TrackApply is involved in a merger, acquisition, asset sale or similar
              transaction, your information may be transferred to the successor entity, which will
              be bound to protect it under terms at least as protective as this policy. We will
              notify you before your personal data becomes subject to a materially different
              privacy policy, and you may delete your account at any time.
            </p>
          </Section>

          <Section title="11. Contact Us">
            <p>
              If you have questions, concerns, or data deletion requests
              regarding this Privacy Policy, please contact:
            </p>
            <div className="mt-3 p-4 bg-slate-800/60 rounded-xl border border-slate-700/60 text-sm space-y-1">
              <p className="text-white font-semibold">TrackApply</p>
              <p>
                Email:{' '}
                <a
                  href="mailto:contato@codara.tech"
                  className="text-violet-400 hover:underline"
                >
                  contato@codara.tech
                </a>
              </p>
              <p>
                Website:{' '}
                <a
                  href="https://trackapply-zeta.vercel.app"
                  className="text-violet-400 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  https://trackapply-zeta.vercel.app
                </a>
              </p>
            </div>
          </Section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 mt-8 py-6">
        <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
          <span>© 2026 TrackApply. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-indigo-400 transition-colors"
            >
              <GitHubIcon className="w-4 h-4" />
              <span>GitHub</span>
            </a>
            <span className="text-slate-800">•</span>
            <span>Privacy Policy · Last updated {lastUpdated}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
