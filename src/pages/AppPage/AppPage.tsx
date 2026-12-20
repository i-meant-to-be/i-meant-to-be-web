import { useState, useSyncExternalStore } from 'react';
import { useLoaderData, useLocation, useParams } from 'react-router-dom';
import { APP_LOCALES, type AppLocale } from '../../apps';
import type { loader } from '../../apps/loader';
import { extractHeadings } from '../../components/extractHeadings';
import MarkdownContent from '../../components/MarkdownContent';
import Seo from '../../components/Seo';
import TableOfContents from '../../components/TableOfContents';
import routes from '../../routes/route';
import { CONTACT_EMAIL, SITE_NAME } from '../../site';
import NotFoundPage from '../NotFoundPage/NotFoundPage';
import LocaleToggle from './components/LocaleToggle';

const TOC_TITLES: Record<AppLocale, string> = {
  ko: '목차',
  en: 'Contents',
};

const CONTACT_LABELS: Record<AppLocale, string> = {
  ko: '문의',
  en: 'Contact',
};

function subscribeNoop() {
  return () => {};
}

function getServerDefaultLocale(): AppLocale {
  return 'ko';
}

function resolveInitialLocale(search: string): AppLocale {
  const param = new URLSearchParams(search).get('lang');
  if (param === 'ko' || param === 'en') return param;
  if (
    typeof navigator !== 'undefined' &&
    navigator.language.toLowerCase().startsWith('ko')
  ) {
    return 'ko';
  }
  return 'en';
}

export default function AppPage() {
  const { id } = useParams<{ id: string }>();
  const { search } = useLocation();
  const app = useLoaderData<Awaited<ReturnType<typeof loader>>>();
  const defaultLocale = useSyncExternalStore(
    subscribeNoop,
    () => resolveInitialLocale(search),
    getServerDefaultLocale,
  );
  const [selectedLocale, setSelectedLocale] = useState<AppLocale | null>(null);

  const locale = selectedLocale ?? defaultLocale;
  const path = `${routes.APPS}/${id ?? ''}`;

  const handleLocaleSelect = (nextLocale: AppLocale) => {
    setSelectedLocale(nextLocale);
  };

  if (!app) {
    return <NotFoundPage />;
  }

  return (
    <div className="flex min-h-screen w-full items-start justify-baseline bg-cream px-8 py-16 md:px-16 md:py-24">
      <Seo path={path} />
      <main className="flex w-full max-w-[1024px] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 md:gap-6">
          <h1 className="text-4xl font-bold tracking-tighter leading-normal break-keep md:text-5xl">
            {app.meta.name}
          </h1>
          <LocaleToggle selected={locale} onSelect={handleLocaleSelect} />
        </header>

        {APP_LOCALES.map((itemLocale) => {
          const slugPrefix = `${itemLocale}-`;
          const content = app.content[itemLocale];

          return (
            <article
              key={itemLocale}
              lang={itemLocale}
              hidden={locale !== itemLocale}
            >
              <TableOfContents
                headings={extractHeadings(content, slugPrefix)}
                title={TOC_TITLES[itemLocale]}
              />
              <MarkdownContent content={content} slugPrefix={slugPrefix} />
            </article>
          );
        })}

        <footer className="mt-16 border-t border-on-cream/20 pt-6 md:mt-20 md:pt-8">
          <p className="text-sm md:text-base">
            <span className="font-bold">{CONTACT_LABELS[locale]}: </span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-indigo underline hover:text-indigo-enhanced"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-3 text-xs text-on-cream/60 md:mt-4 md:text-sm">
            © {SITE_NAME}
          </p>
        </footer>
      </main>
    </div>
  );
}
