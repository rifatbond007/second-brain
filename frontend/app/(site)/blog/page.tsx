import type { Metadata } from "next";
import Link from "next/link";
import { Hero, WIDTH } from "@/components/site";
import { POST_DATE, POSTS } from "@/lib/posts";

export const metadata: Metadata = { title: "Blog", description: "Short guides to CVs, match scores and how CareerPilot works." };

export default function Blog() {
  return (
    <>
      <Hero title="Notes on CVs and matching">Short guides that help with your next application, and explain what CareerPilot does with your CV.</Hero>
      <ul className={`grid gap-4 pb-24 lg:grid-cols-2 ${WIDTH}`}>
        {POSTS.map((post, i) => (
          <li key={post.slug} className={i === 0 ? "lg:col-span-2" : ""}>
            <Link href={`/blog/${post.slug}`} className={`group flex h-full flex-col rounded-2xl border border-line bg-sheet p-2 transition hover:-translate-y-0.5 hover:shadow-md ${i === 0 ? "lg:grid lg:grid-cols-2" : ""}`}>
              <span className={`flex min-h-52 items-end rounded-xl p-6 ${post.colour} ${i === 0 ? "lg:min-h-80" : ""}`}>
                <h2 className="max-w-md text-3xl leading-[1.12] tracking-[-0.03em] text-balance">{post.title}</h2>
              </span>
              <span className="flex flex-1 flex-col justify-between gap-6 p-4 sm:p-6">
                <span className="text-lg text-muted">{post.summary}</span>
                <span className="text-sm text-muted">{POST_DATE}, {post.minutes} min read</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
