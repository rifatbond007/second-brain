/** Remounts on navigation, so each part of the app eases in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-rise">{children}</div>;
}
