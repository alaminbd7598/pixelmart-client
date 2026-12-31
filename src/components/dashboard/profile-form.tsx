"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Field, ImageField, TextArea } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/misc";
import { api, ApiError, errorText } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { shortDate } from "@/lib/format";
import type { Profile } from "@/lib/types";
import { LoadError, PageTitle } from "./parts";

export function ProfilePage({ children }: { children?: (profile: Profile) => React.ReactNode }) {
  const profile = useQuery({ queryKey: ["me"], queryFn: () => api<Profile>("/me") });
  return (
    <>
      <PageTitle title="Profile" text="Keep your details up to date." />
      {profile.isPending && <div className="skeleton h-96 w-full" />}
      {profile.isError && <LoadError error={profile.error} retry={() => profile.refetch()} />}
      {profile.data && (
        <>
          <ProfileForm key={profile.data._id} profile={profile.data} />
          {children?.(profile.data)}
        </>
      )}
    </>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const client = useQueryClient();
  const router = useRouter();
  const { refetch } = authClient.useSession();
  const [image, setImage] = useState(profile.image);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const seller = profile.role === "seller";
  const save = useMutation({
    mutationFn: (body: object) => api<Profile>("/me", { method: "PATCH", body }),
    onSuccess: (data) => {
      client.setQueryData(["me"], data);
      toast.success("Your profile is saved");
      void refetch(); // the navbar shows the same name and photo
      router.refresh();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fields) setErrors(error.fields);
      toast.error(errorText(error));
    },
  });
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.8fr_1fr]">
      <form
        className="panel space-y-5 p-6"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setErrors({});
          save.mutate({
            name: form.get("name"),
            phone: form.get("phone"),
            bio: form.get("bio"),
            image,
            ...(seller ? { storeName: form.get("storeName"), website: form.get("website") } : {}),
          });
        }}
      >
        <ImageField label="Profile image" name="image" value={image} onChange={setImage} error={errors.image} round />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" name="name" defaultValue={profile.name} minLength={2} maxLength={60} error={errors.name} required />
          <Field label="Phone" name="phone" type="tel" defaultValue={profile.phone} error={errors.phone} optional />
          {seller && (
            <>
              <Field label="Store name" name="storeName" defaultValue={profile.storeName} minLength={3} maxLength={50} error={errors.storeName} required />
              <Field label="Website" name="website" type="url" defaultValue={profile.website} placeholder="https://" error={errors.website} optional />
            </>
          )}
        </div>
        <TextArea label="Bio" name="bio" defaultValue={profile.bio} maxLength={400} hint={seller ? "Shown on your public creator profile" : undefined} error={errors.bio} optional />
        <button className="btn btn-accent" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save profile"}
        </button>
      </form>
      <dl className="panel space-y-4 p-6">
        <div>
          <dt className="muted text-sm">Email</dt>
          <dd className="break-all font-semibold">{profile.email}</dd>
        </div>
        <div>
          <dt className="muted text-sm">Role</dt>
          <dd className="font-semibold capitalize">{profile.role}</dd>
        </div>
        <div>
          <dt className="muted mb-1 text-sm">Account status</dt>
          <dd>
            <StatusBadge status={profile.status} />
          </dd>
        </div>
        <div>
          <dt className="muted text-sm">Member since</dt>
          <dd className="font-semibold">{shortDate(profile.createdAt)}</dd>
        </div>
        <p className="muted text-pretty text-sm">Only an Admin can change your role and account status.</p>
      </dl>
    </div>
  );
}
