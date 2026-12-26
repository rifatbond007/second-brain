import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { Frame, H2, Hero } from "@/components/site";
import { primaryButton, quietButton } from "@/components/ui";

export const metadata: Metadata = { title: "Platforms", description: "Use CareerPilot in your browser on Ubuntu or Windows, or through its REST API." };

const PLATFORMS: { id: string; icon: IconName; title: string; text: string; points: string[]; href: string; link: string }[] = [
  { id: "web", icon: "dashboard", title: "Web app", text: "Everything happens in your browser, at an address that only your computer can open.", points: ["Works in a current version of your browser", "Layouts for wide and narrow windows"], href: "/dashboard", link: "Open the dashboard" },
  { id: "api", icon: "report", title: "REST API", text: "Every action in the app is also an API call, so your own scripts can upload CVs and read reports.", points: ["Plain JSON over HTTP", "Examples in Python, TypeScript and cURL"], href: "/developers", link: "See the API" },
  { id: "ubuntu", icon: "briefcase", title: "Ubuntu", text: "Runs with PostgreSQL and Redis installed on the same machine.", points: ["Python 3.12 or newer", "Node.js 20.9 or newer"], href: "/docs/install#ubuntu", link: "Install on Ubuntu" },
  { id: "windows", icon: "file", title: "Windows", text: "Runs without WSL. It uses a free online PostgreSQL database, because pgvector is hard to install on Windows.", points: ["Python 3.13 and Node.js LTS", "No Redis needed"], href: "/docs/install#windows", link: "Install on Windows" },
];

export default function Platforms() {
  return (
    <>
      <Hero title="Runs on your computer. Opens in your browser." actions={<><Link href="/docs/install" className={primaryButton}>Install it</Link><Link href="/dashboard" className={quietButton}>Open the app</Link></>}>
        CareerPilot is a web app you run yourself. Your files and reports go into a database that you control.
      </Hero>
      <Frame>
        <div className="grid gap-4 md:grid-cols-2">
          {PLATFORMS.map((p) => (
            <section key={p.id} id={p.id} className="reveal flex flex-col rounded-2xl border border-line bg-sheet p-6 sm:p-8">
              <span className="grid size-11 place-items-center rounded-full bg-tint"><Icon name={p.icon} /></span>
              <h2 className="mt-6 text-2xl tracking-[-0.025em]">{p.title}</h2>
              <p className="mt-2 text-lg text-muted">{p.text}</p>
              <ul className="mt-5 mb-7 space-y-2">
                {p.points.map((point) => <li key={point} className="flex gap-2.5"><Icon name="check" className="mt-1 size-4 text-route" />{point}</li>)}
              </ul>
              <Link href={p.href} className={`${quietButton} mt-auto self-start`}>{p.link}</Link>
            </section>
          ))}
        </div>
      </Frame>
      <Frame>
        <div className="grid gap-x-14 gap-y-6 lg:grid-cols-2">
          <h2 className={`${H2} reveal`}>What isn&apos;t available</h2>
          <p className="reveal text-lg text-muted">
            There is no phone app or browser extension. You also can&apos;t open CareerPilot from another device: it has no login, so it only answers the computer it runs on.
          </p>
        </div>
      </Frame>
    </>
  );
}
