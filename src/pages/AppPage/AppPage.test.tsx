import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { loader } from '../../apps/loader';
import routes from '../../routes/route';
import { CONTACT_EMAIL } from '../../site';
import AppPage from './AppPage';

function renderAt(initialPath: string) {
  const router = createMemoryRouter(
    [
      {
        path: routes.APP_DETAIL,
        element: <AppPage />,
        loader,
      },
    ],
    { initialEntries: [initialPath] },
  );

  return render(<RouterProvider router={router} />);
}

function mockBrowserLanguage(language: string) {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language);
}

describe('AppPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders an existing app in a standalone layout without blog navigation', async () => {
    mockBrowserLanguage('ko-KR');
    renderAt('/apps/imtwol');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'imtwol' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '홈' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: '개인정보처리방침' }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 2, name: '오픈소스 라이선스' }),
    ).toBeVisible();

    const contactLink = screen.getByRole('link', { name: CONTACT_EMAIL });
    expect(contactLink).toHaveAttribute('href', `mailto:${CONTACT_EMAIL}`);
    expect(screen.getByText('문의:')).toBeInTheDocument();
  });

  it('toggles between Korean and English documents in-place without duplicate heading ids', async () => {
    mockBrowserLanguage('ko-KR');
    const user = userEvent.setup();
    renderAt('/apps/imtwol');

    const koButton = await screen.findByRole('button', { name: '한국어' });
    const enButton = screen.getByRole('button', { name: 'English' });

    expect(koButton).toHaveAttribute('aria-pressed', 'true');
    expect(enButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(enButton);

    expect(koButton).toHaveAttribute('aria-pressed', 'false');
    expect(enButton).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('heading', { level: 2, name: 'Privacy Policy' }),
    ).toBeVisible();
    expect(screen.getByText('Contact:')).toBeInTheDocument();

    const headingIds = Array.from(document.querySelectorAll('article [id]')).map(
      (element) => element.id,
    );
    expect(headingIds.length).toBeGreaterThan(0);
    expect(new Set(headingIds).size).toBe(headingIds.length);
  });

  it('resolves table of contents anchors to real prefixed heading ids in both locales', async () => {
    mockBrowserLanguage('ko-KR');
    const user = userEvent.setup();
    renderAt('/apps/imtwol');

    const koTocLink = await screen.findByRole('link', {
      name: '개인정보처리방침',
    });
    const koHref = koTocLink.getAttribute('href');
    expect(koHref).toMatch(/^#ko-/);
    expect(document.getElementById(koHref!.slice(1))).toHaveTextContent(
      '개인정보처리방침',
    );

    await user.click(screen.getByRole('button', { name: 'English' }));

    const enTocLink = screen.getByRole('link', { name: 'Privacy Policy' });
    const enHref = enTocLink.getAttribute('href');
    expect(enHref).toMatch(/^#en-/);
    expect(document.getElementById(enHref!.slice(1))).toHaveTextContent(
      'Privacy Policy',
    );
  });

  it('selects initial locale from browser language and allows ?lang= override', async () => {
    mockBrowserLanguage('en-US');
    const firstRender = renderAt('/apps/imtwol');

    expect(
      await screen.findByRole('button', { name: 'English' }),
    ).toHaveAttribute('aria-pressed', 'true');
    firstRender.unmount();

    renderAt('/apps/imtwol?lang=ko');
    expect(
      await screen.findByRole('button', { name: '한국어' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows a not-found page for an unknown app id', async () => {
    renderAt('/apps/does-not-exist');

    expect(
      await screen.findByRole('heading', { name: /찾을 수 없어요/ }),
    ).toBeInTheDocument();
  });
});
