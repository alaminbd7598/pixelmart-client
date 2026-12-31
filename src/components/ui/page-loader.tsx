import { PixelCube } from "./solid";

/** A turning pixel. Shown while a page is on its way. */
export function PageLoader({ label = "Loading the page" }: { label?: string }) {
  return (
    <div className="grid min-h-[60vh] flex-1 place-items-center" role="status">
      <div className="flex flex-col items-center gap-7">
        <PixelCube size="2.75rem" className="cube-fast" />
        <p className="muted">{label}</p>
      </div>
    </div>
  );
}
