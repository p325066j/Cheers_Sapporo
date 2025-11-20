import type { Metadata } from 'next';

import { defaultLocale, getDictionary } from '../../../lib/i18n';

export const metadata: Metadata = {
  title: '法務情報 | Cheers Sapporo',
  description:
    '利用規約・プライバシーポリシー・決済ポリシーの要点をまとめています。詳細は最新版の正式文書をご確認ください。',
};

export default function LegalPage() {
  const dictionary = getDictionary(defaultLocale);

  return (
    <main id="top" className="mx-auto w-full max-w-4xl px-6 py-12">
      <header className="mb-10 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {dictionary.common.brandName}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{dictionary.legal.title}</h1>
        <p className="text-base text-muted-foreground">{dictionary.legal.description}</p>
        <p className="text-xs text-muted-foreground">
          {dictionary.legal.lastUpdatedLabel}:{' '}
          <time dateTime={dictionary.legal.lastUpdatedAt}>{dictionary.legal.lastUpdatedAt}</time>
        </p>
      </header>

      <div className="space-y-10">
        {dictionary.legal.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="rounded-lg border border-border bg-card p-6 shadow-sm"
          >
            <h2 id={`${section.id}-heading`} className="text-xl font-semibold text-foreground">
              {section.heading}
            </h2>
            <p className="mt-4 leading-relaxed text-foreground">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-12">
        <a
          href="#top"
          className="text-sm font-medium text-primary underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {dictionary.common.backToTop}
        </a>
      </div>
    </main>
  );
}
