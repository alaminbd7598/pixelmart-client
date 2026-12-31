import { ArtGroup } from "@/components/home/asset-art";

export function AuthShell({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="shell grid flex-1 items-center gap-12 py-12 lg:grid-cols-2 lg:py-16">
      <div className="mx-auto w-full max-w-md">
        <h1 className="heading">{title}</h1>
        <p className="muted mt-2 text-pretty">{text}</p>
        <div className="mt-8">{children}</div>
      </div>
      <ArtGroup kinds={["template", "kit", "illustration", "slides"]} className="hidden lg:grid" />
    </div>
  );
}
