import { useMemo } from 'react';
import clsx from 'clsx';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';
import './highlight.css';

interface MarkdownContentProps {
  content: string;
  slugPrefix?: string;
}

function createLinkComponent(slugPrefix?: string): Components['a'] {
  return function MarkdownLink({ children, href }) {
    const isFragment = typeof href === 'string' && href.startsWith('#');
    const isMailto = typeof href === 'string' && href.startsWith('mailto:');
    const isExternal = typeof href === 'string' && !isFragment && !isMailto;

    const resolvedHref =
      slugPrefix &&
      isFragment &&
      href.length > 1 &&
      !href.slice(1).startsWith(slugPrefix)
        ? `#${slugPrefix}${href.slice(1)}`
        : href;

    return (
      <a
        href={resolvedHref}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noreferrer' : undefined}
        className="text-indigo underline hover:text-indigo-enhanced"
      >
        {children}
      </a>
    );
  };
}

const components: Components = {
  h1: ({ id, children }) => (
    <h1
      id={id}
      className="mt-10 text-3xl font-bold break-keep first:mt-0 md:mt-12 md:text-4xl"
    >
      {children}
    </h1>
  ),
  h2: ({ id, children }) => (
    <h2
      id={id}
      className="mt-8 text-2xl font-bold break-keep md:mt-10 md:text-3xl"
    >
      {children}
    </h2>
  ),
  h3: ({ id, children }) => (
    <h3
      id={id}
      className="mt-6 text-xl font-bold break-keep md:mt-8 md:text-2xl"
    >
      {children}
    </h3>
  ),
  h4: ({ id, children }) => (
    <h4 id={id} className="mt-5 text-lg font-bold break-keep md:mt-7 md:text-xl">
      {children}
    </h4>
  ),
  // h5는 본문(p)과 같은 크기다. 굵기로만 구분하며, 이보다 깊은 제목은 쓰지 않는다
  // (docs/architecture/posts.md §3).
  h5: ({ id, children }) => (
    <h5
      id={id}
      className="mt-4 text-sm font-bold break-keep md:mt-6 md:text-lg"
    >
      {children}
    </h5>
  ),
  p: ({ children }) => (
    <p className="mt-4 text-sm break-keep leading-[1.8] md:mt-6 md:text-lg">
      {children}
    </p>
  ),
  a: createLinkComponent(),
  img: ({ src, alt }) => (
    <img
      src={typeof src === 'string' ? src : undefined}
      alt={alt ?? ''}
      loading="lazy"
      className="mt-4 max-w-full rounded md:mt-6"
    />
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-1 pl-6 md:mt-6 md:space-y-2 md:pl-8">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-1 pl-6 md:mt-6 md:space-y-2 md:pl-8">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-sm break-keep md:text-lg">{children}</li>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-4 border-l-4 border-indigo/40 pl-4 text-on-cream/80 md:mt-6 md:pl-6 md:text-lg">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="mt-4 overflow-x-auto bg-on-cream-enhanced/5 p-4 text-sm md:mt-6 md:p-6 md:text-base">
      {children}
    </pre>
  ),
  code: ({ className, children }) => {
    if (!className) {
      return (
        <code className="rounded bg-on-cream-enhanced/5 px-1.5 py-0.5 font-mono text-sm md:px-2 md:py-1 md:text-base">
          {children}
        </code>
      );
    }
    return (
      <code className={clsx('font-mono text-sm md:text-base', className)}>
        {children}
      </code>
    );
  },
  table: ({ children }) => (
    <div className="mt-4 overflow-x-auto md:mt-6">
      <table className="w-full border-collapse text-sm md:text-base">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-on-cream/20 px-3 py-2 text-left font-bold md:px-4 md:py-3">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-on-cream/20 px-3 py-2 md:px-4 md:py-3">
      {children}
    </td>
  ),
  hr: () => <hr className="mt-8 border-on-cream/20 md:mt-10" />,
};

export default function MarkdownContent({
  content,
  slugPrefix,
}: MarkdownContentProps) {
  const resolvedComponents = useMemo(
    () =>
      slugPrefix
        ? { ...components, a: createLinkComponent(slugPrefix) }
        : components,
    [slugPrefix],
  );

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={
        slugPrefix
          ? [[rehypeSlug, { prefix: slugPrefix }], rehypeHighlight]
          : [rehypeSlug, rehypeHighlight]
      }
      components={resolvedComponents}
    >
      {content}
    </ReactMarkdown>
  );
}
