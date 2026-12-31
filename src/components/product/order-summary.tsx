import { money } from "@/lib/format";

export function OrderSummary({ subtotal, discount, total }: { subtotal: number; discount: number; total: number }) {
  return (
    <dl className="space-y-3 tabular-nums">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{money(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Discount</dt>
        <dd className={discount ? "font-medium text-success" : ""}>
          {discount ? `−${money(discount)}` : money(0)}
        </dd>
      </div>
      <div className="flex justify-between border-t border-base-300 pt-3 text-lg font-bold">
        <dt>Final amount</dt>
        <dd>{money(total)}</dd>
      </div>
    </dl>
  );
}

export function LineItem({
  item,
  children,
}: {
  item: { name: string; thumbnail: string; sellerName: string; price: number; regularPrice: number };
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 py-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.thumbnail} alt="" className="aspect-[4/3] w-24 rounded-field object-cover" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{item.name}</p>
        <p className="muted text-sm">by {item.sellerName}</p>
        {children}
      </div>
      <p className="text-right tabular-nums">
        <span className="block font-semibold">{money(item.price)}</span>
        {item.regularPrice > item.price && (
          <span className="muted text-sm line-through">{money(item.regularPrice)}</span>
        )}
      </p>
    </div>
  );
}
