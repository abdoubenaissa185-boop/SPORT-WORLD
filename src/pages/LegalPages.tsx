import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { SEED_AUTHORS } from '../data/seedData';
import { usePageMeta } from '../hooks/usePageMeta';

const LegalShell: React.FC<{
  kicker: string;
  title: string;
  subtitle: string;
  updatedLabel?: string;
  children: React.ReactNode;
}> = ({ kicker, title, subtitle, updatedLabel, children }) => (
  <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
    <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
      <p className="text-xs font-semibold tracking-wider uppercase text-red-700 dark:text-red-400">
        {kicker}
      </p>
      <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
        {title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
        {subtitle}
      </p>
      {updatedLabel && (
        <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">{updatedLabel}</p>
      )}
    </div>
    <div className="mt-8 space-y-8 text-[15px] leading-[1.8] text-neutral-700 dark:text-neutral-300">
      {children}
    </div>
  </main>
);

export const AboutPage: React.FC = () => {
  usePageMeta({
    title: 'About Us | SPORT WORLD',
    description:
      'Learn about SPORT WORLD, our international sports newsroom covering European football, NFL, and Rugby Union, and our commitment to independent journalism.',
  });

  return (
    <LegalShell
      kicker="Publication Profile"
      title="About SPORT WORLD"
      subtitle="Independent, fast, and analytically rigorous coverage of global football, American Football (NFL), and international Rugby Union."
    >
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
          Our Mission
        </h2>
        <p>
          SPORT WORLD was founded to bridge real-time matchday reporting with thoughtful, long-form sports journalism. Whether you are tracking a Champions League evening across Europe, dissecting fourth-quarter quarterback adjustments in the NFL, or following set-piece battles across the Six Nations and The Rugby Championship, our newsroom prioritizes clarity, tactical substance, and accuracy over sensationalism.
        </p>
        <p>
          Every story published on SPORT WORLD is written, fact-checked, and edited by subject-matter correspondents. Our live football scores centre covers the Premier League, La Liga, Serie A, Bundesliga, Ligue 1, UEFA Champions League, and senior international fixtures with transparent timestamps and zero clutter.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
          Editorial Masthead &amp; Desks
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {SEED_AUTHORS.map((author) => (
            <div
              key={author.id}
              className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-red-700 dark:text-red-400">
                {author.desk}
              </p>
              <h3 className="mt-1 font-serif text-lg font-semibold text-neutral-950 dark:text-white">
                {author.name}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{author.role}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {author.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-neutral-200 dark:border-neutral-800 pt-6">
        <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
          Journalistic Independence
        </h2>
        <p>
          Advertising and commercial sponsorships are kept strictly separate from editorial decision-making. Readers can review our full sourcing, attribution, and corrections protocols in our{' '}
          <Link to="/editorial-guidelines" className="font-medium text-red-700 dark:text-red-400 underline">
            Editorial Guidelines
          </Link>
          .
        </p>
      </section>
    </LegalShell>
  );
};

export const ContactPage: React.FC = () => {
  usePageMeta({
    title: 'Contact Us | SPORT WORLD',
    description:
      'Get in touch with the SPORT WORLD editorial desk for story tips, corrections, press accreditation, advertising inquiries, or technical support.',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('General Editorial');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, department, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your inquiry. Please check your entries.');
      } else {
        setConfirmation(data.message || 'Your message has been received.');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegalShell
      kicker="Newsroom Inquiries"
      title="Contact SPORT WORLD"
      subtitle="Reach our editorial, corrections, press, or commercial teams directly. We aim to reply within 1–2 business days."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6"
          >
            {confirmation && (
              <div
                role="status"
                className="flex items-start gap-3 border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{confirmation}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-800 dark:text-red-200"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-dept" className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Department
              </label>
              <select
                id="contact-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              >
                <option value="General Editorial">General Editorial Desk</option>
                <option value="Corrections & Fact-Check">Corrections &amp; Fact-Check</option>
                <option value="Advertising & Sponsorship">Advertising &amp; Sponsorship</option>
                <option value="Privacy & Legal">Privacy &amp; Legal</option>
                <option value="Technical Support">Technical Support</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Subject *
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                minLength={3}
                maxLength={200}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                minLength={10}
                maxLength={4000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5 space-y-4 text-sm">
            <h2 className="font-serif text-lg font-semibold text-neutral-950 dark:text-white">
              Direct Desks
            </h2>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-red-700 dark:text-red-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-neutral-900 dark:text-white">Editorial &amp; Corrections</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">editorial@sportworld.media</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-red-700 dark:text-red-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-neutral-900 dark:text-white">Privacy &amp; Compliance</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">privacy@sportworld.media</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-red-700 dark:text-red-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-neutral-900 dark:text-white">Newsroom Bureaus</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  London · New York · Madrid · Dublin
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </LegalShell>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  usePageMeta({
    title: 'Privacy Policy | SPORT WORLD',
    description:
      'SPORT WORLD Privacy Policy detailing data collection, cookies, Google AdSense advertising disclosures, Google Analytics 4 usage, and reader privacy rights.',
  });

  return (
    <LegalShell
      kicker="Legal & Data Protection"
      title="Privacy Policy"
      subtitle="How SPORT WORLD collects, uses, and safeguards visitor information across our news portal and live score services."
      updatedLabel="Effective Date: December 1, 2026"
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          1. Information We Collect
        </h2>
        <p>
          When you browse SPORT WORLD, we may collect non-personally identifiable technical information such as browser type, device viewport, referring URL, and pages viewed. If you voluntarily submit an inquiry via our Contact Us form, we collect your name, email address, and message strictly for responding to your request.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          2. Cookies, Google AdSense &amp; Third-Party Advertising
        </h2>
        <p>
          SPORT WORLD uses cookies and browser storage to remember reading preferences (such as dark or light mode) and to support advertising through Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to SPORT WORLD or other websites.
        </p>
        <p>
          Google&apos;s use of advertising cookies enables it and its partners to serve ads to readers based on their visits to this site and/or other sites on the Internet. Users may opt out of personalized advertising at any time by visiting Google Ads Settings (adssettings.google.com) or by visiting www.aboutads.info/choices.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          3. Analytics &amp; Measurement
        </h2>
        <p>
          We may use Google Analytics 4 (GA4) to understand aggregate readership patterns, popular sports categories, and article engagement so we can improve our reporting and site performance. Analytics data is reviewed in aggregate form and is never sold to third-party data brokers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          4. Your Privacy Rights (GDPR &amp; CCPA)
        </h2>
        <p>
          Depending on your jurisdiction, you have the right to request access to, correction of, or deletion of personal data submitted through our forms, as well as the right to opt out of non-essential cookies. To exercise these rights, please reach out through our{' '}
          <Link to="/contact" className="font-medium text-red-700 dark:text-red-400 underline">
            Contact Us
          </Link>{' '}
          page.
        </p>
      </section>
    </LegalShell>
  );
};

export const TermsPage: React.FC = () => {
  usePageMeta({
    title: 'Terms of Service | SPORT WORLD',
    description:
      'Terms of Service governing access to SPORT WORLD articles, live score feeds, intellectual property, and acceptable use.',
  });

  return (
    <LegalShell
      kicker="Legal Agreement"
      title="Terms of Service"
      subtitle="Conditions governing your use of the SPORT WORLD website, editorial content, and live sports score modules."
      updatedLabel="Last Updated: December 1, 2026"
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or reading SPORT WORLD, you agree to comply with these Terms of Service and all applicable local, national, and international laws. If you do not agree with these terms, please discontinue use of the site.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          2. Intellectual Property &amp; Editorial Content
        </h2>
        <p>
          All original reporting, match analysis, headlines, site design, and editorial graphics published on SPORT WORLD are protected by copyright and intellectual property laws. Brief quotations for commentary or news aggregation are permitted with clear attribution and a direct link to the original article URL.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          3. Live Scores &amp; Informational Accuracy
        </h2>
        <p>
          SPORT WORLD strives to deliver accurate, timely live football scores, fixture schedules, and statistical metrics. However, live match data is provided strictly for informational and journalistic purposes and is not guaranteed to be error-free or suitable for wagering or financial decision-making.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          4. External Links &amp; Advertisements
        </h2>
        <p>
          Our pages may display third-party advertisements (including Google AdSense units) and links to external sports governing bodies. SPORT WORLD is not responsible for the content, terms, or privacy practices of external websites.
        </p>
      </section>
    </LegalShell>
  );
};

export const EditorialGuidelinesPage: React.FC = () => {
  usePageMeta({
    title: 'Editorial Guidelines | SPORT WORLD',
    description:
      'SPORT WORLD journalistic standards covering fact-checking, sourcing, corrections, independence, and mandatory human review for AI-assisted drafts.',
  });

  return (
    <LegalShell
      kicker="Journalistic Standards"
      title="Editorial Guidelines"
      subtitle="Our newsroom standards for accuracy, verification, fairness, and transparent publishing across global football, NFL, and Rugby."
      updatedLabel="Reviewed: December 1, 2026"
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          1. Accuracy &amp; Verification
        </h2>
        <p>
          Every match report, transfer dispatch, injury update, and tactical analysis published on SPORT WORLD must be corroborated against official league records, primary press conferences, or at least two independent sources. Statistical claims include clear timeframes and competition context.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          2. Editorial Independence &amp; Advertising Separation
        </h2>
        <p>
          SPORT WORLD maintains a strict firewall between editorial coverage and advertising revenue. Display ad units are clearly labeled &ldquo;Advertisement&rdquo; and never influence match ratings, rankings, or investigative reporting.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          3. Responsible Use of AI Drafting Tools
        </h2>
        <p>
          Our newsroom uses internal AI-assisted drafting tools strictly for headline brainstorming, outline generation, and match-summary preparation. Every AI-assisted draft is saved exclusively in Draft status and undergoes full fact-checking, original reporting verification, and line-by-line editing by a named human editor before publication.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white">
          4. Corrections Policy
        </h2>
        <p>
          When factual errors occur, we correct them promptly and transparently, updating the article&apos;s &ldquo;Updated&rdquo; timestamp. Readers may flag potential inaccuracies directly via our{' '}
          <Link to="/contact" className="font-medium text-red-700 dark:text-red-400 underline">
            Contact Us
          </Link>{' '}
          desk.
        </p>
      </section>
    </LegalShell>
  );
};
