import { ArtTile } from "@/components/home/asset-art";

export function AuthShell({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="shell grid flex-1 items-center gap-12 py-12 lg:grid-cols-2 lg:py-16">
      <div className="mx-auto w-full max-w-md">
        <h1 className="heading">{title}</h1>
        <p className="muted mt-2 text-pretty">{text}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div className="hidden grid-cols-2 gap-4 lg:grid" aria-hidden="true">
        <ArtTile kind="template" className="aspect-square" />
        <ArtTile kind="kit" className="aspect-square translate-y-8" />
        <ArtTile kind="illustration" className="aspect-square" />
        <ArtTile kind="slides" className="aspect-square translate-y-8" />
      </div>
    </div>
  );
}
