import type { loader } from '../../posts/loader';
import { useParams, useLoaderData } from 'react-router-dom';
import Layout from '../../components/Layout';
import Seo from '../../components/Seo';
import TagList from '../../components/TagList';
import routes from '../../routes/route';
import { getAllPostSummaries } from '../../posts';
import { formatDate } from '../../posts/formatDate';
import { extractHeadings } from '../../components/extractHeadings';
import MarkdownContent from '../../components/MarkdownContent';
import TableOfContents from '../../components/TableOfContents';
import BackToListButton from './components/BackToListButton';
import PostListSection from './components/PostListSection';
import ShareButton from './components/ShareButton';
import NotFoundPage from '../NotFoundPage/NotFoundPage';

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const post = useLoaderData<Awaited<ReturnType<typeof loader>>>();
  const path = `${routes.POST}/${id ?? ''}`;

  if (!post) {
    return <NotFoundPage />;
  }

  return (
    <Layout>
      <Seo path={path} />

      <div className="flex flex-row items-center justify-between mb-24 md:mb-32">
        <BackToListButton />
        <ShareButton />
      </div>

      <article className="select-text">
        <h1 className="text-4xl font-bold tracking-tighter leading-normal break-keep mb-8 md:text-5xl md:mb-10">
          {post.meta.title}
        </h1>
        <TagList
          category={post.meta.category}
          tags={post.meta.tags}
          className="mb-2 md:mb-3"
        />
        <p className="mb-8 text-sm text-on-cream/60 md:mb-10 md:text-base">
          {formatDate(post.meta.date)}
        </p>

        <TableOfContents headings={extractHeadings(post.content)} />
        <MarkdownContent content={post.content} />
      </article>

      <PostListSection
        posts={getAllPostSummaries()}
        className="mb-12 md:mb-16"
      />

      <BackToListButton className="self-end" />
    </Layout>
  );
}
