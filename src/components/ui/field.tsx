"use client";

import { Eye, EyeOff, ImagePlus } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { api, errorText } from "@/lib/api";

interface Shared {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  optional?: boolean;
}

function Wrap({ id, label, error, hint, optional, children }: Shared & { id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
        {optional && <span className="muted font-normal"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="mt-1.5 text-sm font-medium text-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-note`} className="muted mt-1.5 text-sm">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const describe = (id: string, { error, hint }: Shared) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${id}-note` : undefined,
});

export function Field({
  label, name, error, hint, optional, ...input
}: Shared & Omit<React.ComponentProps<"input">, "name">) {
  const id = useId();
  const shared = { label, name, error, hint, optional };
  return (
    <Wrap id={id} {...shared}>
      <input
        id={id}
        name={name}
        className={`input ${error ? "input-error" : ""}`}
        {...describe(id, shared)}
        {...input}
      />
    </Wrap>
  );
}

export function TextArea({
  label, name, error, hint, optional, ...input
}: Shared & Omit<React.ComponentProps<"textarea">, "name">) {
  const id = useId();
  const shared = { label, name, error, hint, optional };
  return (
    <Wrap id={id} {...shared}>
      <textarea
        id={id}
        name={name}
        rows={4}
        className={`textarea leading-relaxed ${error ? "textarea-error" : ""}`}
        {...describe(id, shared)}
        {...input}
      />
    </Wrap>
  );
}

export function Select({
  label, name, error, hint, optional, children, ...input
}: Shared & Omit<React.ComponentProps<"select">, "name">) {
  const id = useId();
  const shared = { label, name, error, hint, optional };
  return (
    <Wrap id={id} {...shared}>
      <select
        id={id}
        name={name}
        className={`select ${error ? "select-error" : ""}`}
        {...describe(id, shared)}
        {...input}
      >
        {children}
      </select>
    </Wrap>
  );
}

export function PasswordField(props: Shared & Omit<React.ComponentProps<"input">, "name">) {
  const { label, name, error, hint, optional, ...input } = props;
  const id = useId();
  const [visible, setVisible] = useState(false);
  const shared = { label, name, error, hint, optional };
  return (
    <Wrap id={id} {...shared}>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          className={`input pr-12 ${error ? "input-error" : ""}`}
          {...describe(id, shared)}
          {...input}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 z-10 grid w-11 place-items-center"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </Wrap>
  );
}

/** Paste an image link, or upload a picture that is hosted on imgbb. */
export function ImageField({
  value,
  onChange,
  round = false,
  ...shared
}: Shared & { value: string; onChange: (url: string) => void; round?: boolean }) {
  const id = useId();
  const [busy, setBusy] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Choose an image file");
    if (file.size > 4 * 1024 * 1024) return void toast.error("The image must be 4 MB or smaller");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const { url } = await api<{ url: string }>("/uploads/image", {
        method: "POST",
        body: form,
        open: true,
      });
      onChange(url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Wrap id={id} {...shared}>
      <div className="flex items-start gap-3">
        <span
          className={`grid size-12 shrink-0 place-items-center overflow-hidden border border-base-300 bg-base-200 ${round ? "rounded-full" : "rounded-field"}`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Preview" className="size-full object-cover" />
          ) : (
            <ImagePlus className="muted size-5" />
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
          <input
            id={id}
            name={shared.name}
            type="url"
            inputMode="url"
            placeholder="https://"
            value={value}
            onChange={(event) => onChange(event.target.value.trim())}
            className={`input ${shared.error ? "input-error" : ""}`}
            {...describe(id, shared)}
          />
          <label className={`btn btn-outline shrink-0 ${busy ? "btn-disabled" : ""}`}>
            {busy ? "Uploading…" : "Upload"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              disabled={busy}
              aria-label={`Upload ${shared.label.toLowerCase()}`}
              onChange={(event) => {
                void upload(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
      </div>
    </Wrap>
  );
}
