/** A template mounts again on every page change, so each page slides in softly. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in flex flex-1 flex-col">{children}</div>;
}
