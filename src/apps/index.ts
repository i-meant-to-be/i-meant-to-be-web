export const APP_LOCALES = ['ko', 'en'] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

export interface AppMeta {
  name: string;
  description: string;
}

export interface AppSummary {
  id: string;
  meta: AppMeta;
}

export interface AppData extends AppSummary {
  content: Record<AppLocale, string>;
}

const APP_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const META_PATH_PATTERN = /^\.\/content\/([^/]+)\/meta\.json$/;
const DOC_PATH_PATTERN = /^\.\/content\/([^/]+)\/([^/]+)\.md$/;

export function validateAppMeta(id: string, raw: unknown): AppMeta {
  if (!APP_ID_PATTERN.test(id)) {
    throw new Error(
      `App id "${id}" must be lowercase kebab-case alphanumeric.`,
    );
  }

  if (typeof raw !== 'object' || raw === null) {
    throw new Error(`App "${id}" meta.json must be a JSON object.`);
  }

  const record = raw as Record<string, unknown>;
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const description =
    typeof record.description === 'string' ? record.description.trim() : '';

  if (!name) {
    throw new Error(`App "${id}" meta.json is missing required field "name".`);
  }
  if (!description) {
    throw new Error(
      `App "${id}" meta.json is missing required field "description".`,
    );
  }

  return { name, description };
}

const metaModules = import.meta.glob<unknown>('./content/*/meta.json', {
  eager: true,
  import: 'default',
});

const docLoaders = import.meta.glob<string>('./content/*/*.md', {
  query: '?raw',
  import: 'default',
});

const apps: AppSummary[] = Object.entries(metaModules)
  .map(([path, rawMeta]) => {
    const match = path.match(META_PATH_PATTERN);
    if (!match) {
      throw new Error(`Unexpected app metadata path: ${path}`);
    }
    const id = match[1];
    const meta = validateAppMeta(id, rawMeta);

    for (const locale of APP_LOCALES) {
      const docPath = `./content/${id}/${locale}.md`;
      if (!docLoaders[docPath]) {
        throw new Error(`App "${id}" is missing required document "${docPath}".`);
      }
    }

    return { id, meta };
  })
  .sort((a, b) => a.id.localeCompare(b.id));

const appIds = new Set(apps.map((app) => app.id));
for (const docPath of Object.keys(docLoaders)) {
  const match = docPath.match(DOC_PATH_PATTERN);
  if (!match) continue;
  const [, id, locale] = match;
  if (!appIds.has(id)) {
    throw new Error(`App document "${docPath}" is missing its meta.json.`);
  }
  if (!(APP_LOCALES as readonly string[]).includes(locale)) {
    throw new Error(
      `App document "${docPath}" uses unsupported locale "${locale}". Expected one of: ${APP_LOCALES.join(', ')}.`,
    );
  }
}

export function getAllAppSummaries(): AppSummary[] {
  return apps;
}

export function getAppSummaryById(id: string): AppSummary | undefined {
  return apps.find((app) => app.id === id);
}

export async function loadApp(id: string): Promise<AppData | undefined> {
  const summary = getAppSummaryById(id);
  if (!summary) return undefined;

  const [ko, en] = await Promise.all([
    docLoaders[`./content/${id}/ko.md`](),
    docLoaders[`./content/${id}/en.md`](),
  ]);

  return {
    ...summary,
    content: { ko: ko.trim(), en: en.trim() },
  };
}
