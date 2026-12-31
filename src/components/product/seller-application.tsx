"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Field, TextArea } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/misc";
import { api, ApiError, errorText } from "@/lib/api";
import { shortDate } from "@/lib/format";
import type { SellerApplication } from "@/lib/types";

export function SellerApplicationPanel({ role, categories }: { role: string; categories: string[] }) {
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const application = useQuery({
    queryKey: ["application"],
    queryFn: () => api<SellerApplication | null>("/seller-applications/me"),
  });
  const send = useMutation({
    mutationFn: (body: object) =>
      api<SellerApplication>("/seller-applications", { method: "POST", body }),
    onSuccess: (data) => {
      client.setQueryData(["application"], data);
      setEditing(false);
      toast.success("Your application is sent");
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fields) setErrors(error.fields);
      toast.error(errorText(error));
    },
  });

  if (role !== "buyer") {
    return (
      <div className="panel self-start p-8">
        <h2 className="text-xl font-bold">
          {role === "seller" ? "Your Seller account is active" : "Admins cannot apply"}
        </h2>
        <p className="muted mt-2">
          {role === "seller"
            ? "Add products and follow your sales from the Seller dashboard."
            : "You review these applications in the Admin dashboard."}
        </p>
        <Link href={role === "seller" ? "/dashboard/seller" : "/dashboard/admin/sellers"} className="btn btn-primary mt-6">
          {role === "seller" ? "Open Seller dashboard" : "Review applications"}
        </Link>
      </div>
    );
  }
  if (application.isPending) return <div className="skeleton h-96 w-full" />;
  if (application.isError) {
    return (
      <div className="panel self-start p-8" role="alert">
        <p>{errorText(application.error)}</p>
        <button type="button" className="btn btn-outline mt-4" onClick={() => application.refetch()}>
          Try again
        </button>
      </div>
    );
  }

  const current = application.data;
  if (current && !editing) {
    return (
      <div className="panel self-start p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Your application</h2>
          <StatusBadge status={current.status} />
        </div>
        <dl className="mt-6 space-y-4">
          <div>
            <dt className="muted text-sm">Store name</dt>
            <dd className="font-semibold">{current.storeName}</dd>
          </div>
          <div>
            <dt className="muted text-sm">Sent</dt>
            <dd>{shortDate(current.createdAt)}</dd>
          </div>
          {current.reviewNote && (
            <div className="rounded-field bg-error/5 p-4">
              <dt className="font-semibold text-error">Why it was rejected</dt>
              <dd className="mt-1">{current.reviewNote}</dd>
            </div>
          )}
        </dl>
        <p className="muted mt-6 text-pretty">
          {current.status === "pending" && "An Admin will look at it soon. You can check the status on this page."}
          {current.status === "approved" && "You are approved. Reload this page to open your Seller dashboard."}
          {current.status === "rejected" && "You can correct the details and apply again."}
        </p>
        {current.status === "approved" ? (
          // A full page load picks up the new role.
          <button type="button" className="btn btn-accent mt-5" onClick={() => window.location.assign("/dashboard/seller")}>
            Open Seller dashboard
          </button>
        ) : (
          current.status === "rejected" && (
            <button type="button" className="btn btn-accent mt-5" onClick={() => setEditing(true)}>
              Apply again
            </button>
          )
        )}
      </div>
    );
  }

  return (
    <form
      className="panel space-y-5 self-start p-6 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setErrors({});
        send.mutate({
          storeName: form.get("storeName"),
          storeDescription: form.get("storeDescription"),
          phone: form.get("phone"),
          portfolioUrl: form.get("portfolioUrl"),
          productTypes: form.getAll("productTypes"),
        });
      }}
    >
      <h2 className="text-xl font-bold">Seller application</h2>
      <Field label="Store name" name="storeName" defaultValue={current?.storeName} minLength={3} maxLength={50} error={errors.storeName} required />
      <TextArea label="Store description" name="storeDescription" defaultValue={current?.storeDescription} minLength={40} maxLength={800} hint="What do you make, and who is it for? At least 40 characters" error={errors.storeDescription} required />
      <fieldset>
        <legend className="mb-2 font-medium">What will you sell?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {categories.map((name) => (
            <label key={name} className="flex items-center gap-2.5">
              <input type="checkbox" name="productTypes" value={name} defaultChecked={current?.productTypes.includes(name)} className="checkbox checkbox-primary checkbox-sm" />
              {name}
            </label>
          ))}
        </div>
        {errors.productTypes && <p className="mt-2 text-sm font-medium text-error">{errors.productTypes}</p>}
      </fieldset>
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" defaultValue={current?.phone} placeholder="+880 1XXX XXXXXX" error={errors.phone} required />
      <Field label="Portfolio link" name="portfolioUrl" type="url" defaultValue={current?.portfolioUrl} placeholder="https://" error={errors.portfolioUrl} optional />
      <button className="btn btn-accent w-full" disabled={send.isPending}>
        {send.isPending ? "Sending…" : "Send application"}
      </button>
    </form>
  );
}
