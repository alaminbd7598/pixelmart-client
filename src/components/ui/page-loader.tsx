/** Four pixels that light up in turn. Shown while a page is on its way. */
export function PageLoader({ label = "Loading the page" }: { label?: string }) {
  return (
    <div className="grid min-h-[60vh] flex-1 place-items-center" role="status">
      <div className="flex flex-col items-center gap-5">
        <div className="grid grid-cols-2 gap-1.5" aria-hidden="true">
          {[0, 1, 3, 2].map((order) => (
            <span
              key={order}
              className="size-5 animate-pulse rounded-[3px] bg-primary odd:bg-accent"
              style={{ animationDelay: `${order * 180}ms` }}
            />
          ))}
        </div>
        <p className="muted">{label}</p>
      </div>
    </div>
  );
}
