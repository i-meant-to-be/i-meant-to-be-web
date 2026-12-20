import { describe, expect, it } from 'vitest';
import {
  getAllAppSummaries,
  getAppSummaryById,
  loadApp,
  validateAppMeta,
} from './index';

describe('apps loader', () => {
  it('lists registered app summaries including imtwol', () => {
    const summaries = getAllAppSummaries();

    expect(summaries.map((app) => app.id)).toContain('imtwol');
    expect(getAppSummaryById('imtwol')?.meta.name).toBe('imtwol');
  });

  it('loads Korean and English markdown content for an existing app', async () => {
    const app = await loadApp('imtwol');

    expect(app).toBeDefined();
    expect(app?.meta.name).toBe('imtwol');
    expect(app?.content.ko).toContain('## 개인정보처리방침');
    expect(app?.content.ko).toContain('## 오픈소스 라이선스');
    expect(app?.content.en).toContain('## Privacy Policy');
    expect(app?.content.en).toContain('## Open Source Licenses');
  });

  it('returns undefined for an unknown app id', async () => {
    expect(getAppSummaryById('does-not-exist')).toBeUndefined();
    expect(await loadApp('does-not-exist')).toBeUndefined();
  });
});

describe('validateAppMeta', () => {
  it('accepts valid kebab-case ids and non-empty fields', () => {
    expect(
      validateAppMeta('my-app-2', {
        name: ' My App ',
        description: ' App description ',
      }),
    ).toEqual({
      name: 'My App',
      description: 'App description',
    });
  });

  it('rejects invalid app ids', () => {
    expect(() =>
      validateAppMeta('MyApp', { name: 'MyApp', description: 'desc' }),
    ).toThrow('lowercase kebab-case');
  });

  it('rejects missing name or description', () => {
    expect(() => validateAppMeta('imtwol', { description: 'desc' })).toThrow(
      '"name"',
    );
    expect(() => validateAppMeta('imtwol', { name: 'imtwol' })).toThrow(
      '"description"',
    );
  });
});
