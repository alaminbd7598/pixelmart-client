"use client";

import { useMutation } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { useId, useState } from "react";
import { ProductCard, ProductGridSkeleton } from "@/components/product/product-card";
import { api, errorText } from "@/lib/api";
import type { ProductCardData } from "@/lib/types";

interface Answer {
  summary: string;
  picks: { product: ProductCardData; reason: string }[];
}

const examples = [
  "A portfolio website for a photographer, under $40",
  "Icons and UI parts for a mobile banking app",
  "Slides for a startup pitch",
];

/** The question goes to Express, which asks the AI model to choose from real products only. */
export function AiFinder() {
  const id = useId();
  const [query, setQuery] = useState("");
  const ask = useMutation({
    mutationFn: (text: string) =>
      api<Answer>("/ai/recommend", { method: "POST", body: { query: text }, open: true }),
  });
  const submit = (text: string) => {
    if (text.trim().length >= 5) ask.mutate(text.trim());
  };

  return (
    <div>
      <form
        className="panel p-5 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault();
          submit(query);
        }}
      >
        <label htmlFor={id} className="text-lg font-semibold">
          What are you working on?
        </label>
        <textarea
          id={id}
          rows={3}
          value={query}
          minLength={5}
          maxLength={400}
          required
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Describe the project, the tools you use and your budget"
          className="textarea mt-3 text-base"
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                disabled={ask.isPending}
                className="btn btn-sm h-auto border-base-300 bg-base-200 py-1.5 text-left font-medium"
                onClick={() => {
                  setQuery(example);
                  submit(example);
                }}
              >
                {example}
              </button>
            ))}
          </div>
          <button className="btn btn-accent" disabled={ask.isPending}>
            <Sparkles className="size-4" />
            {ask.isPending ? "Looking…" : "Find products"}
          </button>
        </div>
      </form>

      <div aria-live="polite" className={ask.isIdle ? "" : "mt-8"}>
        {ask.isPending && (
          <>
            <p className="mb-5 flex items-center gap-3 font-medium">
              <span className="loading loading-dots" /> Reading the catalogue for you
            </p>
            <ProductGridSkeleton count={3} />
          </>
        )}
        {ask.isError && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-box border border-error/40 bg-error/5 p-5">
            <p className="font-medium">{errorText(ask.error)}</p>
            <button type="button" className="btn btn-outline" onClick={() => submit(query)}>
              Try again
            </button>
          </div>
        )}
        {ask.isSuccess && (
          <>
            <p className="max-w-3xl text-pretty text-lg leading-relaxed">{ask.data.summary}</p>
            {ask.data.picks.length > 0 && (
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {ask.data.picks.map(({ product, reason }) => (
                  <li key={product._id}>
                    <ProductCard product={product} note={reason} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
