"use client";

import React from "react";
import { useGetSettingsByTypeQuery, type SettingType } from "@/redux/api/settingApi";
import { PolicyPage, type PolicySection } from "./PolicyPage";
import { Spinner } from "./Spinner";

interface SettingPolicyPageProps {
  type: SettingType;
  eyebrow: string;
  title: string;
  intro: string;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Splits admin-entered text on blank lines into paragraphs, keeping single line breaks. */
function renderContent(content: string) {
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => (
      <p key={i} className="whitespace-pre-line">
        {p}
      </p>
    ));
}

/** Policy page whose sections come from the backend `setting/:type` endpoint. */
export function SettingPolicyPage({ type, eyebrow, title, intro }: SettingPolicyPageProps) {
  const { data, isLoading, isError, refetch } = useGetSettingsByTypeQuery(type);

  // Oldest first, so sections keep the order the admin added them in
  const items = [...(data?.data ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const sections: PolicySection[] = items.map((item) => ({
    key: item._id,
    title: item.title,
    body: renderContent(item.content),
  }));

  const lastUpdated = items.reduce<string | null>(
    (latest, item) => (!latest || item.updatedAt > latest ? item.updatedAt : latest),
    null
  );

  let status: React.ReactNode = null;
  if (isLoading) {
    status = <Spinner />;
  } else if (isError) {
    status = (
      <div className="rounded-2xl bg-stone-900/50 border border-stone-800 p-8 text-center space-y-3">
        <p className="text-sm text-stone-300">Couldn&apos;t load this page right now.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-5 py-2 rounded-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium tracking-wider transition-colors cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  } else if (sections.length === 0) {
    status = (
      <div className="rounded-2xl bg-stone-900/50 border border-stone-800 p-8 text-center text-sm text-stone-400">
        Nothing has been published here yet.
      </div>
    );
  }

  return (
    <PolicyPage
      eyebrow={eyebrow}
      title={title}
      intro={intro}
      updated={lastUpdated ? formatDate(lastUpdated) : undefined}
      sections={sections}
      status={status}
    />
  );
}
