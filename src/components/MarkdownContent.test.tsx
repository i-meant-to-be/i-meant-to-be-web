import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MarkdownContent from './MarkdownContent';

describe('MarkdownContent', () => {
  it('uses the responsive paragraph text size', () => {
    render(<MarkdownContent content="본문" />);

    expect(screen.getByText('본문')).toHaveClass('text-sm', 'md:text-lg');
  });

  it('uses the responsive text size for level-five headings', () => {
    render(<MarkdownContent content="##### 다섯 번째 단계 제목" />);

    expect(screen.getByRole('heading', { level: 5 })).toHaveClass(
      'text-sm',
      'md:text-lg',
    );
  });

  it('uses the responsive text size for list items', () => {
    render(<MarkdownContent content="- 목록 항목" />);

    expect(screen.getByRole('listitem')).toHaveClass(
      'text-sm',
      'md:text-lg',
    );
  });

  it('renders normalized emphasis without exposing Markdown markers', () => {
    render(
      <MarkdownContent
        content={`'**내용**'으로 **한국어**(English)는 '***강한 강조***'`}
      />,
    );

    expect(screen.getByText('내용').closest('strong')).not.toBeNull();
    expect(screen.getByText('한국어').closest('strong')).not.toBeNull();
    expect(screen.getByText('강한 강조').closest('strong')).not.toBeNull();
    expect(document.body).not.toHaveTextContent('**');
  });

  it('applies slugPrefix to heading ids when provided', () => {
    render(<MarkdownContent content="## Privacy Policy" slugPrefix="en-" />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Privacy Policy' }),
    ).toHaveAttribute('id', 'en-privacy-policy');
  });

  it('prefixes internal fragment links to match prefixed heading ids without double-prefixing', () => {
    render(
      <MarkdownContent
        content={
          '## Privacy Policy\n\n[Policy](#privacy-policy) [Already](#en-privacy-policy) [Root](#) [External](https://example.com) [Mail](mailto:imeanttobe.dev@gmail.com)'
        }
        slugPrefix="en-"
      />,
    );

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Privacy Policy',
    });
    const policyLink = screen.getByRole('link', { name: 'Policy' });
    expect(policyLink).toHaveAttribute('href', `#${heading.id}`);
    expect(policyLink).not.toHaveAttribute('target');

    expect(screen.getByRole('link', { name: 'Already' })).toHaveAttribute(
      'href',
      '#en-privacy-policy',
    );
    expect(screen.getByRole('link', { name: 'Root' })).toHaveAttribute(
      'href',
      '#',
    );
    expect(screen.getByRole('link', { name: 'External' })).toHaveAttribute(
      'href',
      'https://example.com',
    );
    expect(screen.getByRole('link', { name: 'External' })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(screen.getByRole('link', { name: 'Mail' })).toHaveAttribute(
      'href',
      'mailto:imeanttobe.dev@gmail.com',
    );
    expect(screen.getByRole('link', { name: 'Mail' })).not.toHaveAttribute(
      'target',
    );
  });

  it('opens external links in a new tab while keeping anchor and mailto links in-place', () => {
    render(
      <MarkdownContent content="[외부](https://example.com) [목차](#top) [문의](mailto:imeanttobe.dev@gmail.com)" />,
    );

    const external = screen.getByRole('link', { name: '외부' });
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noreferrer');

    const anchor = screen.getByRole('link', { name: '목차' });
    expect(anchor).not.toHaveAttribute('target');
    expect(anchor).not.toHaveAttribute('rel');

    const mailto = screen.getByRole('link', { name: '문의' });
    expect(mailto).not.toHaveAttribute('target');
    expect(mailto).not.toHaveAttribute('rel');
  });
});
