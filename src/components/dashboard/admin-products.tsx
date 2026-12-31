"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/ui/misc";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { api, errorText } from "@/lib/api";
import { money, shortDate } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";
import { asOptions, DataTable, FilterSelect, PageTitle, TableSearch, Thumb, useTable } from "./parts";
import { ProductInfo } from "./product-info";

type Action = "approved" | "rejected" | "archived" | "delete";

const texts: Record<Exclude<Action, "approved">, { title: string; text: string; action: string }> = {
  rejected: { title: "Reject this product?", text: "The seller sees your reason and can fix the product.", action: "Reject product" },
  archived: { title: "Archive this product?", text: "It leaves the shop but stays in this list.", action: "Archive product" },
  delete: { title: "Delete this product?", text: "It is removed for good. Buyers who already paid can still download it.", action: "Delete product" },
};

export function AdminProducts() {
  const client = useQueryClient();
  const table = useTable<ProductCardData>("admin-products", "/admin/products");
  const [viewing, setViewing] = useState<ProductCardData | null>(null);
  const [confirm, setConfirm] = useState<{ product: ProductCardData; action: Exclude<Action, "approved"> } | null>(null);
  const act = useMutation({
    mutationFn: ({ product, action, reason }: { product: ProductCardData; action: Action; reason?: string }) =>
      action === "delete"
        ? api(`/admin/products/${product._id}`, { method: "DELETE" })
        : api(`/admin/products/${product._id}/status`, { method: "PATCH", body: { status: action, reason } }),
    onSuccess: (_data, { action }) => {
      toast.success(action === "delete" ? "Product deleted" : `Product ${action}`);
      setConfirm(null);
      setViewing(null);
      for (const key of ["admin-products", "stats", "product-info"]) void client.invalidateQueries({ queryKey: [key] });
    },
    onError: (error) => toast.error(errorText(error)),
  });
  const openFile = useMutation({
    mutationFn: (id: string) => api<{ url: string }>(`/admin/products/${id}/file`),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error) => toast.error(errorText(error)),
  });
  const approve = (product: ProductCardData) => act.mutate({ product, action: "approved" });
  const ask = (product: ProductCardData, action: Exclude<Action, "approved">) => {
    setViewing(null);
    setConfirm({ product, action });
  };
  return (
    <>
      <PageTitle title="Products" text="Check new products, then approve them or tell the seller what to fix." />
      <DataTable
        table={table}
        noun="products"
        empty="No products match."
        toolbar={
          <>
            <TableSearch label="Search by product or seller" value={table.filters.search ?? ""} onSearch={(value) => table.setFilter("search", value)} />
            <FilterSelect label="All statuses" value={table.filters.status ?? ""} options={asOptions(["pending", "approved", "rejected", "archived"])} onChange={(value) => table.setFilter("status", value)} />
          </>
        }
        columns={[
          { head: "Product", cell: (product) => <Thumb src={product.thumbnail} name={product.name} /> },
          { head: "Seller", cell: (product) => product.sellerName },
          { head: "Category", cell: (product) => product.category?.name },
          { head: "Price", align: "right", cell: (product) => money(product.effectivePrice) },
          { head: "Status", cell: (product) => <StatusBadge status={product.status} /> },
          { head: "Submitted", cell: (product) => <span className="whitespace-nowrap">{shortDate(product.submittedAt)}</span> },
          {
            head: "Actions",
            cell: (product) => (
              <div className="flex gap-1">
                <button type="button" className="btn btn-outline btn-xs" onClick={() => setViewing(product)}>View</button>
                {product.status !== "approved" && (
                  <button type="button" className="btn btn-primary btn-xs" disabled={act.isPending} onClick={() => approve(product)}>Approve</button>
                )}
                {product.status !== "rejected" && (
                  <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => ask(product, "rejected")}>Reject</button>
                )}
                {product.status !== "archived" && (
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => ask(product, "archived")}>Archive</button>
                )}
                <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => ask(product, "delete")}>Delete</button>
              </div>
            ),
          },
        ]}
      />
      {viewing && (
        <Modal title="Product details" wide onClose={() => setViewing(null)}>
          <ProductInfo path={`/admin/products/${viewing._id}`} />
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn btn-outline mr-auto" disabled={openFile.isPending} onClick={() => openFile.mutate(viewing._id)}>
              Download file to check
            </button>
            {viewing.status !== "rejected" && (
              <button type="button" className="btn btn-ghost text-error" onClick={() => ask(viewing, "rejected")}>Reject</button>
            )}
            {viewing.status !== "approved" && (
              <button type="button" className="btn btn-primary" disabled={act.isPending} onClick={() => approve(viewing)}>Approve</button>
            )}
          </div>
        </Modal>
      )}
      {confirm && (
        <ConfirmModal
          title={texts[confirm.action].title}
          text={`${confirm.product.name}. ${texts[confirm.action].text}`}
          action={texts[confirm.action].action}
          reasonLabel={confirm.action === "rejected" ? "Reason for the seller" : undefined}
          busy={act.isPending}
          onConfirm={(reason) => act.mutate({ ...confirm, reason: confirm.action === "rejected" ? reason : undefined })}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  );
}
