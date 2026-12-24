import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose, UploadCall, WIDTH } from "@/components/site";
import { PageTitle } from "@/components/ui";
import { POST_DATE, POSTS } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => POSTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) notFound();
  return (
    <>
      <article className={`pt-12 pb-20 lg:pt-16 ${WIDTH}`}>
        <div className="mx-auto max-w-2xl text-lg">
          <PageTitle title={post.title} back={{ href: "/blog", label: "Blog" }}>{POST_DATE}, {post.minutes} min read</PageTitle>
          <Prose>{post.body}</Prose>
          <div className="mt-14 border-t border-line pt-6">
            <h2 className="font-medium">Read next</h2>
            <ul className="mt-2">
              {POSTS.filter((p) => p !== post).map((p) => <li key={p.slug}><Link href={`/blog/${p.slug}`} className="inline-block py-1.5 underline underline-offset-3 hover:text-route">{p.title}</Link></li>)}
            </ul>
          </div>
        </div>
      </article>
      <UploadCall title="See how your own CV does." />
    </>
  );
}
