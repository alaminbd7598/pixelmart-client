"use client";

import { LineItem, OrderSummary } from "@/components/product/order-summary";
import { StatusBadge } from "@/components/ui/misc";
import { Modal } from "@/components/ui/modal";
import { shortDate } from "@/lib/format";
import type { Order, PaymentInfo } from "@/lib/types";
import { Details } from "./parts";

export function ValidationDetails({ payment }: { payment: PaymentInfo }) {
  return (
    <Details
      rows={[
        ["Payment status", <StatusBadge key="status" status={payment.status} />],
        ["Gateway", "Stripe"],
        ["Transaction ID", payment.transactionId ?? "None"],
        ["Validated", shortDate(payment.validatedAt)],
        ...(payment.validation
          ? ([
              ["Gateway answer", payment.validation.paymentStatus],
              ["Amount matches order", payment.validation.amountMatched ? "Yes" : "No"],
              ["Checked by", payment.validation.source === "webhook" ? "Stripe webhook" : "Server check after payment"],
              ["Mode", payment.validation.livemode ? "Live" : "Test"],
            ] as [string, string][])
          : []),
      ]}
    />
  );
}

export function OrderModal({ order, showBuyer = false, onClose }: { order: Order; showBuyer?: boolean; onClose: () => void }) {
  return (
    <Modal title={`Order ${order.orderNo}`} onClose={onClose} wide>
      <Details
        rows={[
          ...(showBuyer ? ([["Buyer", `${order.buyerName} (${order.buyerEmail})`]] as [string, string][]) : []),
          ["Ordered", shortDate(order.createdAt)],
          ["Order status", <StatusBadge key="status" status={order.status} />],
        ]}
      />
      <h3 className="mt-6 font-bold">Products</h3>
      <ul className="divide-y divide-base-300">
        {order.items.map((item) => (
          <li key={item.productId}>
            <LineItem item={item} />
          </li>
        ))}
      </ul>
      <div className="mt-3 border-t border-base-300 pt-4">
        <OrderSummary {...order} />
      </div>
      <h3 className="mb-1 mt-7 font-bold">Transaction</h3>
      <ValidationDetails payment={order.payment} />
    </Modal>
  );
}
