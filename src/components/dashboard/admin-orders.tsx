"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/ui/misc";
import { Modal } from "@/components/ui/modal";
import { money, shortDate } from "@/lib/format";
import type { Order } from "@/lib/types";
import { OrderModal, ValidationDetails } from "./order-details";
import { asOptions, DataTable, FilterSelect, PageTitle, TableSearch, useTable } from "./parts";

const Buyer = ({ order }: { order: Pick<Order, "buyerName" | "buyerEmail"> }) => (
  <span>
    <span className="block font-semibold">{order.buyerName}</span>
    <span className="muted text-sm">{order.buyerEmail}</span>
  </span>
);

export function AdminOrders() {
  const table = useTable<Order>("admin-orders", "/admin/orders");
  const [open, setOpen] = useState<Order | null>(null);
  return (
    <>
      <PageTitle title="Orders" text="An order becomes paid only when Stripe confirms it. It cannot be changed by hand." />
      <DataTable
        table={table}
        noun="orders"
        empty="No orders match."
        toolbar={
          <>
            <TableSearch label="Search by order ID or buyer email" value={table.filters.search ?? ""} onSearch={(value) => table.setFilter("search", value)} />
            <FilterSelect label="All statuses" value={table.filters.status ?? ""} options={asOptions(["pending", "completed", "failed", "cancelled"])} onChange={(value) => table.setFilter("status", value)} />
          </>
        }
        columns={[
          { head: "Order ID", cell: (order) => <span className="font-semibold">{order.orderNo}</span> },
          { head: "Buyer", cell: (order) => <Buyer order={order} /> },
          { head: "Products", cell: (order) => <span className="line-clamp-2 min-w-48">{order.items.map((item) => item.name).join(", ")}</span> },
          { head: "Total", align: "right", cell: (order) => money(order.total) },
          { head: "Status", cell: (order) => <StatusBadge status={order.status} /> },
          { head: "Date", cell: (order) => <span className="whitespace-nowrap">{shortDate(order.createdAt)}</span> },
          {
            head: "Actions",
            cell: (order) => (
              <button type="button" className="btn btn-outline btn-xs" onClick={() => setOpen(order)}>View details</button>
            ),
          },
        ]}
      />
      {open && <OrderModal order={open} showBuyer onClose={() => setOpen(null)} />}
    </>
  );
}

export function AdminPayments() {
  const table = useTable<Pick<Order, "_id" | "orderNo" | "buyerName" | "buyerEmail" | "createdAt" | "payment">>("admin-payments", "/admin/payments");
  const [open, setOpen] = useState<Pick<Order, "orderNo" | "payment"> | null>(null);
  return (
    <>
      <PageTitle title="Payments" text="What Stripe answered for each order. Card details are never stored here." />
      <DataTable
        table={table}
        noun="payments"
        empty="No payments match."
        toolbar={
          <>
            <TableSearch label="Search by transaction ID" value={table.filters.search ?? ""} onSearch={(value) => table.setFilter("search", value)} />
            <FilterSelect label="All statuses" value={table.filters.status ?? ""} options={asOptions(["unpaid", "paid", "failed", "cancelled"])} onChange={(value) => table.setFilter("status", value)} />
          </>
        }
        columns={[
          { head: "Transaction ID", cell: (row) => <span className="font-mono text-sm">{row.payment.transactionId ?? "None"}</span> },
          { head: "Order ID", cell: (row) => <span className="font-semibold">{row.orderNo}</span> },
          { head: "Buyer", cell: (row) => <Buyer order={row} /> },
          { head: "Gateway", cell: () => "Stripe" },
          { head: "Amount", align: "right", cell: (row) => money(row.payment.amount) },
          { head: "Status", cell: (row) => <StatusBadge status={row.payment.status} /> },
          { head: "Validated", cell: (row) => <span className="whitespace-nowrap">{shortDate(row.payment.validatedAt)}</span> },
          {
            head: "Actions",
            cell: (row) => (
              <button type="button" className="btn btn-outline btn-xs" onClick={() => setOpen(row)}>Validation details</button>
            ),
          },
        ]}
      />
      {open && (
        <Modal title={`Payment for ${open.orderNo}`} onClose={() => setOpen(null)}>
          <ValidationDetails payment={open.payment} />
        </Modal>
      )}
    </>
  );
}
