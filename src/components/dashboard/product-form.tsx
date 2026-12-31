"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileArchive, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Field, ImageField, Select, TextArea } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/misc";
import { api, ApiError, errorText } from "@/lib/api";
import { fileSize } from "@/lib/format";
import type { Category, ProductDetail } from "@/lib/types";
import { LoadError, PageTitle } from "./parts";

const FILE_TYPES = ["zip", "rar", "7z", "pdf", "epub", "psd", "ai", "pptx", "fig"];
const MAX_FILE = 100 * 1024 * 1024;

/** Sends the file straight to private storage and reports progress. */
function putFile(url: string, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    const failed = () => reject(new Error("The file did not upload. Please try again"));
    request.onload = () => (request.status >= 200 && request.status < 300 ? resolve() : failed());
    request.onerror = failed;
    request.send(file);
  });
}

export function AddProduct() {
  return (
    <>
      <PageTitle title="Add Product" text="An Admin checks every new product before it goes on sale." />
      <ProductForm />
    </>
  );
}

export function EditProduct({ id }: { id: string }) {
  const product = useQuery({
    queryKey: ["seller-product", id],
    queryFn: () => api<ProductDetail>(`/seller/products/${id}`),
    staleTime: 0,
    gcTime: 0,
  });
  return (
    <>
      <PageTitle title="Edit Product" text="Changing the name, texts, images, category or file sends the product back for approval. Prices and tags can change at any time.">
        {product.data && <StatusBadge status={product.data.status} />}
      </PageTitle>
      {product.isError && <LoadError error={product.error} retry={() => product.refetch()} />}
      {product.isPending && <div className="skeleton h-96 w-full" />}
      {product.data && <ProductForm product={product.data} />}
    </>
  );
}

function ProductForm({ product }: { product?: ProductDetail }) {
  const router = useRouter();
  const client = useQueryClient();
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => api<Category[]>("/categories", { open: true }),
  });
  const [thumbnail, setThumbnail] = useState(product?.thumbnail ?? "");
  const [previews, setPreviews] = useState(product?.previews ?? [""]);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      let fileKey: string | undefined;
      if (file) {
        setProgress(0);
        const target = await api<{ key: string; uploadUrl: string }>("/uploads/product-file", {
          method: "POST",
          body: { name: file.name, size: file.size },
        });
        await putFile(target.uploadUrl, file, setProgress);
        fileKey = target.key;
      }
      return api<{ status: string }>(product ? `/seller/products/${product._id}` : "/seller/products", {
        method: product ? "PUT" : "POST",
        body: { ...values, fileKey },
      });
    },
    onSuccess: ({ status }) => {
      toast.success(status === "pending" ? "Saved. An Admin will review it" : "Your changes are live");
      for (const key of ["seller-products", "stats", "product-info"]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
      router.push("/dashboard/seller/products");
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fields) setErrors(error.fields);
      toast.error(errorText(error));
    },
    onSettled: () => setProgress(null),
  });

  function pickFile(next: File | undefined) {
    if (!next) return;
    const extension = next.name.split(".").at(-1)?.toLowerCase() ?? "";
    if (!FILE_TYPES.includes(extension)) {
      return void toast.error(`Use one of these file types: ${FILE_TYPES.join(", ")}`);
    }
    if (next.size > MAX_FILE) return void toast.error("The product file must be 100 MB or smaller");
    if (!next.size) return void toast.error("This file is empty");
    setErrors((current) => ({ ...current, fileKey: "" }));
    setFile(next);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const links = previews.map((link) => link.trim()).filter(Boolean);
    const price = Number(form.get("price"));
    const discount = String(form.get("discountPrice"));
    const problems: Record<string, string> = {};
    if (!thumbnail) problems.thumbnail = "Add a thumbnail image";
    if (!links.length) problems.previews = "Add at least one preview image";
    if (!file && !product) problems.fileKey = "Choose the product file";
    if (discount && Number(discount) >= price) {
      problems.discountPrice = "Discount price must be lower than the regular price";
    }
    setErrors(problems);
    if (Object.keys(problems).length) return void toast.error(Object.values(problems)[0]);
    save.mutate({
      name: form.get("name"),
      categoryId: form.get("categoryId"),
      shortDescription: form.get("shortDescription"),
      description: form.get("description"),
      price,
      discountPrice: discount === "" ? null : Number(discount),
      tags: String(form.get("tags")).split(",").map((tag) => tag.trim()).filter(Boolean),
      version: form.get("version") || "1.0",
      releaseNote: form.get("releaseNote") ?? "",
      thumbnail,
      previews: links,
    });
  }

  const shownFile = file ?? (product ? { name: product.fileName, size: product.fileSize } : null);
  const shownType = shownFile?.name.split(".").at(-1)?.toUpperCase();

  return (
    <form onSubmit={submit} className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
      <div className="panel space-y-5 p-6">
        <Field label="Product name" name="name" defaultValue={product?.name} minLength={4} maxLength={90} error={errors.name} required />
        <Select key={categories.data ? "ready" : "loading"} label="Category" name="categoryId" defaultValue={product?.categoryId ?? ""} error={errors.categoryId} required>
          <option value="" disabled>
            {categories.isError ? "Categories did not load" : "Choose a category"}
          </option>
          {categories.data?.map((category) => (
            <option key={category._id} value={category._id}>{category.name}</option>
          ))}
        </Select>
        <TextArea label="Short description" name="shortDescription" rows={2} defaultValue={product?.shortDescription} minLength={20} maxLength={180} hint="One sentence for the product page, 20 to 180 characters" error={errors.shortDescription} required />
        <TextArea label="Full description" name="description" rows={9} defaultValue={product?.description} minLength={60} maxLength={6000} hint="What is inside, who is it for, and what does a buyer need to open it?" error={errors.description} required />
        <ImageField label="Thumbnail image" name="thumbnail" value={thumbnail} onChange={setThumbnail} hint="Looks best at a 4:3 ratio" error={errors.thumbnail} />
        <fieldset className="space-y-3">
          <legend className="sr-only">Preview images</legend>
          {previews.map((link, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className="flex-1">
                <ImageField
                  label={`Preview image ${index + 1}`}
                  name={`preview-${index}`}
                  value={link}
                  onChange={(value) => setPreviews(previews.map((item, position) => (position === index ? value : item)))}
                />
              </div>
              {previews.length > 1 && (
                <button type="button" className="btn btn-ghost btn-square" aria-label={`Remove preview image ${index + 1}`} onClick={() => setPreviews(previews.filter((_, position) => position !== index))}>
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          ))}
          {errors.previews && <p className="text-sm font-medium text-error">{errors.previews}</p>}
          {previews.length < 6 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPreviews([...previews, ""])}>
              <Plus className="size-4" /> Add another preview
            </button>
          )}
        </fieldset>
      </div>
      <div className="space-y-6">
        <div className="panel space-y-5 p-6">
          <div>
            <p className="mb-2 font-medium" id="file-label">Digital product file</p>
            <label className="flex cursor-pointer items-center gap-4 rounded-field border-2 border-dashed border-[#a39c8b] p-4 hover:bg-base-200 has-focus-visible:outline-2 has-focus-visible:outline-accent">
              <FileArchive className="size-8 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block break-all font-semibold">{shownFile?.name ?? "Choose a file"}</span>
                <span className="muted text-sm">{shownFile ? "Click to replace it" : "Up to 100 MB"}</span>
              </span>
              <input type="file" className="sr-only" aria-labelledby="file-label" accept={FILE_TYPES.map((type) => `.${type}`).join(",")} onChange={(event) => pickFile(event.target.files?.[0])} />
            </label>
            {errors.fileKey && <p className="mt-2 text-sm font-medium text-error">{errors.fileKey}</p>}
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <dt className="muted text-sm">File type</dt>
                <dd className="font-semibold">{shownType ?? "Read from the file"}</dd>
              </div>
              <div>
                <dt className="muted text-sm">File size</dt>
                <dd className="font-semibold">{shownFile ? fileSize(shownFile.size) : "Read from the file"}</dd>
              </div>
            </dl>
            <p className="muted mt-3 text-sm">
              Allowed: {FILE_TYPES.join(", ")}. The file is stored privately and only buyers can download it.
            </p>
          </div>
          <Field label="Version" name="version" defaultValue={product?.version ?? "1.0"} maxLength={20} error={errors.version} />
          {product && (
            <Field label="What changed" name="releaseNote" defaultValue={product.releaseNote} maxLength={300} hint="Buyers see this next to a new file" error={errors.releaseNote} optional />
          )}
        </div>
        <div className="panel space-y-5 p-6">
          <Field label="Regular price (USD)" name="price" type="number" min={1} max={10000} step="0.01" defaultValue={product?.price} error={errors.price} required />
          <Field label="Discount price (USD)" name="discountPrice" type="number" min={1} step="0.01" defaultValue={product?.discountPrice ?? ""} error={errors.discountPrice} optional />
          <Field label="Tags" name="tags" defaultValue={product?.tags.join(", ")} placeholder="react, dashboard, dark mode" hint="Separate tags with commas, up to 10" error={errors.tags} required />
        </div>
        {progress !== null && (
          <div role="status">
            <p className="mb-2 font-medium">{progress < 100 ? `Uploading file: ${progress}%` : "Saving the product"}</p>
            <progress className="progress progress-primary w-full" value={progress} max={100} />
          </div>
        )}
        <button className="btn btn-accent btn-lg w-full" disabled={save.isPending}>
          {save.isPending ? "Working…" : product ? "Save changes" : "Submit for approval"}
        </button>
      </div>
    </form>
  );
}
