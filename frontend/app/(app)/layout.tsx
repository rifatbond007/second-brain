import { FeedbackProvider } from "@/components/feedback";
import { Nav } from "@/components/nav";

/** The app itself: everything except the landing page. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <FeedbackProvider>
      <Nav />
      <main id="main" tabIndex={-1} className="pb-28 outline-none lg:pb-16 lg:pl-60">
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10">{children}</div>
      </main>
    </FeedbackProvider>
  );
}
