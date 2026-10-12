"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { updateProfile } from "../actions";

type ProfileViewProps = {
  profile: {
    name: string;
    email: string;
    phone: string | null;
    location: string | null;
    bio: string | null;
    createdAt: string;
  };
  stats: { testimonies: number; saved: number };
};

type Draft = { name: string; phone: string; location: string; bio: string };

/**
 * The profile page: the identity card (initial disc, name, member-since and
 * counters) and "المعلومات الأساسية". The fields are read-only until
 * "تعديل البيانات"; saving validates on the server and reports per field.
 * The email never changes here.
 */
export function ProfileView({ profile, stats }: ProfileViewProps) {
  const t = useTranslations("account.profile");
  const format = useFormatter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [draft, setDraft] = useState<Draft>({
    name: profile.name,
    phone: profile.phone ?? "",
    location: profile.location ?? "",
    bio: profile.bio ?? "",
  });
  const [shown, setShown] = useState<Draft>(draft);

  function save() {
    startTransition(async () => {
      const result = await updateProfile(draft);
      if (result.ok) {
        setShown(draft);
        setEditing(false);
        setErrors({});
        toast.success(result.message);
        return;
      }
      setErrors(Object.fromEntries(Object.entries(result.fieldErrors ?? {}).map(([k, v]) => [k, v?.[0]])));
      if (!result.fieldErrors || Object.keys(result.fieldErrors).length === 0) toast.error(result.message);
    });
  }

  function cancel() {
    setDraft(shown);
    setErrors({});
    setEditing(false);
  }

  const readOnly = !editing;
  const field = (name: keyof Draft) => ({
    id: `profile-${name}`,
    value: draft[name],
    readOnly,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `profile-${name}-error` : undefined,
    onChange: (event: { target: { value: string } }) => {
      setDraft((current) => ({ ...current, [name]: event.target.value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-display-3xl leading-tight font-bold text-foreground">{t("title")}</h1>
          <p className="text-xs-1 leading-5 text-description">{t("subtitle")}</p>
        </div>
        {!editing && (
          <Button type="button" variant="secondary" onClick={() => setEditing(true)} className="h-10 px-5 text-xs-1">
            {t("edit")}
            <Icon name="edit" size={16} />
          </Button>
        )}
      </header>

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-lg border border-card-border/70 bg-card p-6 shadow-card">
        <div className="flex items-center gap-5">
          <span
            aria-hidden
            className="flex size-20 shrink-0 items-center justify-center rounded-full bg-solid-action text-display-3xl font-bold text-primary-foreground"
          >
            {[...shown.name][0]}
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-display-lg leading-[30px] font-bold text-foreground">{shown.name}</h2>
            <p className="text-xs-2 text-subtle-foreground">
              {t("memberSince", {
                date: format.dateTime(new Date(profile.createdAt), {
                  month: "long",
                  year: "numeric",
                  numberingSystem: "latn",
                }),
              })}
            </p>
          </div>
        </div>
        <dl className="flex items-center gap-6">
          {(
            [
              ["testimonies", stats.testimonies],
              ["saved", stats.saved],
            ] as const
          ).map(([key, value]) => (
            <div key={key} className="flex flex-col items-center gap-0.5">
              <dd className="text-display-lg leading-[30px] font-bold text-primary tabular">
                {format.number(value, { numberingSystem: "latn" })}
              </dd>
              <dt className="text-xs-2 text-subtle-foreground">{t(`stats.${key}`)}</dt>
            </div>
          ))}
        </dl>
      </section>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (editing) save();
        }}
        className="flex flex-col gap-6 rounded-lg border border-card-border/70 bg-card p-6 shadow-card"
      >
        <header className="flex flex-col gap-1">
          <h2 className="text-display-lg leading-[30px] font-bold text-foreground">{t("basics.title")}</h2>
          <p className="text-xs-1 text-description">{t("basics.subtitle")}</p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2">
          <Row id="profile-name" label={t("fields.name")} error={errors.name}>
            <Input size="sm" {...field("name")} placeholder={t("fields.namePlaceholder")} maxLength={80} />
          </Row>
          <Row id="profile-email" label={t("fields.email")}>
            <Input size="sm" id="profile-email" value={profile.email} readOnly dir="ltr" className="opacity-80" />
          </Row>
          <Row id="profile-phone" label={t("fields.phone")} error={errors.phone}>
            <Input
              size="sm"
              {...field("phone")}
              dir="ltr"
              inputMode="tel"
              placeholder={editing ? t("fields.phonePlaceholder") : t("fields.empty")}
              maxLength={30}
            />
          </Row>
          <Row id="profile-location" label={t("fields.location")} error={errors.location}>
            <Input
              size="sm"
              {...field("location")}
              placeholder={editing ? t("fields.locationPlaceholder") : t("fields.empty")}
              maxLength={120}
            />
          </Row>
          <Row id="profile-bio" label={t("fields.bio")} error={errors.bio} className="sm:col-span-2">
            <Textarea
              {...field("bio")}
              placeholder={editing ? t("fields.bioPlaceholder") : t("fields.empty")}
              maxLength={500}
            />
          </Row>
        </div>

        {editing && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
            <Button type="submit" disabled={pending} className="h-12 w-44">
              {t("save")}
            </Button>
            <button
              type="button"
              onClick={cancel}
              className="rounded-sm text-xs-1 font-bold text-subtle-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {t("cancel")}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

function Row({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <label htmlFor={id} className="text-xs-1 leading-[19.5px] font-bold text-foreground">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs-1 text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
