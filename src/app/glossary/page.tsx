"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Edit3,
  Info,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useBrandRail } from "@/context/brandrail-context";
import { CopyLanguage } from "@/types/brandrail";

type VaultTab = "terminology" | "key_messages" | "forbidden";

export default function GlossaryPage() {
  const {
    activeBrand,
    displayBrandName,
    brandGlossaryTerms,
    brandKeyMessages,
    brandForbiddenWords,
    canAddTerminology,
    canAddKeyMessage,
    canAddForbiddenWord,
    addGlossaryTerm,
    updateGlossaryTerm,
    deleteGlossaryTerm,
    addKeyMessage,
    updateKeyMessage,
    deleteKeyMessage,
    addForbiddenWord,
    deleteForbiddenWord,
    openUpgradeModal,
    uiLanguage,
    t,
  } = useBrandRail();

  const [activeTab, setActiveTab] = useState<VaultTab>("terminology");
  const [selectedCopyLang, setSelectedCopyLang] = useState<CopyLanguage>("id");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingDeleteRule, setPendingDeleteRule] = useState<{
    type: "term" | "message" | "forbidden";
    id: string;
    label: string;
  } | null>(null);

  const [preferredTerm, setPreferredTerm] = useState("");
  const [avoidedTerm, setAvoidedTerm] = useState("");
  const [contextNote, setContextNote] = useState("");
  const [editingGlossId, setEditingGlossId] = useState<string | null>(null);
  const [editGlossDraft, setEditGlossDraft] = useState({
    preferredTerm: "",
    avoidedTerm: "",
    contextNote: "",
  });

  const [msgTitle, setMsgTitle] = useState("");
  const [msgDetail, setMsgDetail] = useState("");
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editMsgDraft, setEditMsgDraft] = useState({
    title: "",
    detail: "",
  });

  const [forbiddenTerm, setForbiddenTerm] = useState("");
  const [forbiddenReason, setForbiddenReason] = useState("");

  useEffect(() => {
    if (!showAddForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAddForm(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAddForm]);

  const isBilingual = activeBrand.primaryLanguage === "both";
  const effectiveCopyLang: CopyLanguage =
    activeBrand.primaryLanguage === "both"
      ? selectedCopyLang
      : activeBrand.primaryLanguage;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const langGlossaryTerms = useMemo(
    () =>
      isBilingual
        ? brandGlossaryTerms.filter(
            (item) => (item.language ?? "id") === effectiveCopyLang
          )
        : brandGlossaryTerms,
    [brandGlossaryTerms, isBilingual, effectiveCopyLang]
  );

  const langKeyMessages = useMemo(
    () =>
      isBilingual
        ? brandKeyMessages.filter(
            (item) => (item.language ?? "id") === effectiveCopyLang
          )
        : brandKeyMessages,
    [brandKeyMessages, isBilingual, effectiveCopyLang]
  );

  const langForbiddenWords = useMemo(
    () =>
      isBilingual
        ? brandForbiddenWords.filter(
            (item) => (item.language ?? "id") === effectiveCopyLang
          )
        : brandForbiddenWords,
    [brandForbiddenWords, isBilingual, effectiveCopyLang]
  );

  const filteredGlossary = useMemo(() => {
    if (!normalizedQuery) return langGlossaryTerms;
    return langGlossaryTerms.filter(
      (item) =>
        item.preferredTerm.toLowerCase().includes(normalizedQuery) ||
        item.avoidedTerm.toLowerCase().includes(normalizedQuery) ||
        item.contextNote.toLowerCase().includes(normalizedQuery)
    );
  }, [langGlossaryTerms, normalizedQuery]);

  const filteredMessages = useMemo(() => {
    if (!normalizedQuery) return langKeyMessages;
    return langKeyMessages.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.detail.toLowerCase().includes(normalizedQuery)
    );
  }, [langKeyMessages, normalizedQuery]);

  const filteredForbidden = useMemo(() => {
    if (!normalizedQuery) return langForbiddenWords;
    return langForbiddenWords.filter(
      (item) =>
        item.term.toLowerCase().includes(normalizedQuery) ||
        item.reason.toLowerCase().includes(normalizedQuery)
    );
  }, [langForbiddenWords, normalizedQuery]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2000);
  };

  const handleOpenAdd = () => {
    if (activeTab === "terminology" && !canAddTerminology) {
      openUpgradeModal("terminology_limit");
      return;
    }
    if (activeTab === "key_messages" && !canAddKeyMessage) {
      openUpgradeModal("key_message_limit");
      return;
    }
    if (activeTab === "forbidden" && !canAddForbiddenWord) {
      openUpgradeModal("forbidden_limit");
      return;
    }
    setShowAddForm((v) => !v);
  };

  const handleAddGlossary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!preferredTerm.trim() || !avoidedTerm.trim()) return;
    const ok = addGlossaryTerm({
      preferredTerm,
      avoidedTerm,
      contextNote,
      language: effectiveCopyLang,
    });
    if (ok) {
      setPreferredTerm("");
      setAvoidedTerm("");
      setContextNote("");
      setShowAddForm(false);
      notify("Glossary pair added.");
    }
  };

  const handleAddMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgTitle.trim() || !msgDetail.trim()) return;
    const ok = addKeyMessage({
      title: msgTitle,
      detail: msgDetail,
      language: effectiveCopyLang,
    });
    if (ok) {
      setMsgTitle("");
      setMsgDetail("");
      setShowAddForm(false);
      notify("Key message saved.");
    }
  };

  const handleAddForbidden = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forbiddenTerm.trim()) return;
    const ok = addForbiddenWord({
      term: forbiddenTerm,
      reason: forbiddenReason,
      language: effectiveCopyLang,
    });
    if (ok) {
      setForbiddenTerm("");
      setForbiddenReason("");
      setShowAddForm(false);
      notify("Forbidden phrase added.");
    }
  };

  const addButtonLabel =
    activeTab === "terminology"
      ? t.glossary.addTerm
      : activeTab === "key_messages"
      ? t.glossary.addMessage
      : t.glossary.addList;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {t.glossary.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t.glossary.subtitle(displayBrandName)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          {isBilingual && (
            <div
              role="group"
              aria-label={t.brandDna.copyOutputLanguage}
              className="inline-flex h-9 items-center rounded-lg bg-segment p-0.5"
            >
              <button
                type="button"
                onClick={() => setSelectedCopyLang("id")}
                aria-pressed={effectiveCopyLang === "id"}
                className={`h-full rounded-md px-3 text-xs font-semibold transition ${
                  effectiveCopyLang === "id"
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {t.brandDna.langIndonesian}
              </button>
              <button
                type="button"
                onClick={() => setSelectedCopyLang("en")}
                aria-pressed={effectiveCopyLang === "en"}
                className={`h-full rounded-md px-3 text-xs font-semibold transition ${
                  effectiveCopyLang === "en"
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {t.brandDna.langEnglish}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rail px-3.5 text-[13px] font-medium text-white transition hover:bg-rail-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {addButtonLabel}
          </button>
        </div>
      </div>

      {/* Soft Segmented Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap rounded-xl bg-segment p-1"
          role="tablist"
          aria-label="Glossary and Guardrail categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "terminology"}
            onClick={() => {
              setActiveTab("terminology");
              setShowAddForm(false);
            }}
            className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition ${
              activeTab === "terminology"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.glossary.tabTerms}
            <span className="font-mono text-xs text-muted">
              {langGlossaryTerms.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "key_messages"}
            onClick={() => {
              setActiveTab("key_messages");
              setShowAddForm(false);
            }}
            className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition ${
              activeTab === "key_messages"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.glossary.tabMessages}
            <span className="font-mono text-xs text-muted">
              {langKeyMessages.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "forbidden"}
            onClick={() => {
              setActiveTab("forbidden");
              setShowAddForm(false);
            }}
            className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition ${
              activeTab === "forbidden"
                ? "bg-white text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.glossary.tabForbidden}
            <span className="font-mono text-xs text-red-700">
              {langForbiddenWords.length}
            </span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="vault-search-input" className="sr-only">
            {t.glossary.filterPlaceholder}
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            id="vault-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.glossary.filterPlaceholder}
            className="h-9 w-full rounded-lg border border-hairline bg-white pl-9 pr-8 text-[13px] text-ink focus:border-rail"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear filter"
              className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded text-muted hover:bg-subtle hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          {statusMessage}
        </div>
      )}

      {/* Pop-up Add Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="glossary-add-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddForm(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-hairline bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
              <h2
                id="glossary-add-modal-title"
                className="text-base font-semibold text-ink"
              >
                {activeTab === "terminology"
                  ? t.modals.glossary.addTermTitle
                  : activeTab === "key_messages"
                  ? t.modals.glossary.addMessageTitle
                  : t.modals.glossary.addForbiddenTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                aria-label={t.modals.close}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {activeTab === "terminology" && (
              <form onSubmit={handleAddGlossary} className="space-y-4 p-6">
                <div>
                  <label
                    htmlFor="gloss-preferred-input"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.modals.glossary.preferredLabel}
                  </label>
                  <input
                    id="gloss-preferred-input"
                    type="text"
                    required
                    value={preferredTerm}
                    onChange={(e) => setPreferredTerm(e.target.value)}
                    placeholder={t.modals.glossary.preferredPlaceholder}
                    className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gloss-avoided-input"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.modals.glossary.avoidedLabel}
                  </label>
                  <input
                    id="gloss-avoided-input"
                    type="text"
                    required
                    value={avoidedTerm}
                    onChange={(e) => setAvoidedTerm(e.target.value)}
                    placeholder={t.modals.glossary.avoidedPlaceholder}
                    className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gloss-context-input"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.modals.glossary.contextLabel}
                  </label>
                  <textarea
                    id="gloss-context-input"
                    rows={2}
                    value={contextNote}
                    onChange={(e) => setContextNote(e.target.value)}
                    placeholder={t.modals.glossary.contextPlaceholder}
                    className="w-full rounded-lg border border-control bg-white px-3.5 py-2 text-sm text-ink focus:border-rail"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="h-9 rounded-lg border border-hairline bg-white px-4 text-xs font-medium text-ink hover:bg-subtle"
                  >
                    {t.modals.cancel}
                  </button>
                  <button
                    type="submit"
                    className="h-9 rounded-lg bg-rail px-4 text-xs font-medium text-white hover:bg-rail-hover"
                  >
                    {t.modals.glossary.saveTermBtn}
                  </button>
                </div>
              </form>
            )}

            {activeTab === "key_messages" && (
              <form onSubmit={handleAddMessage} className="space-y-4 p-6">
                <div>
                  <label
                    htmlFor="msg-title-input"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.modals.glossary.msgTitleLabel}
                  </label>
                  <input
                    id="msg-title-input"
                    type="text"
                    required
                    value={msgTitle}
                    onChange={(e) => setMsgTitle(e.target.value)}
                    placeholder={t.modals.glossary.msgTitlePlaceholder}
                    className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
                  />
                </div>
                <div>
                  <label
                    htmlFor="msg-detail-input"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.modals.glossary.msgDetailLabel}
                  </label>
                  <textarea
                    id="msg-detail-input"
                    rows={3}
                    required
                    value={msgDetail}
                    onChange={(e) => setMsgDetail(e.target.value)}
                    placeholder={t.modals.glossary.msgDetailPlaceholder}
                    className="w-full rounded-lg border border-control bg-white px-3.5 py-2 text-sm text-ink focus:border-rail"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="h-9 rounded-lg border border-hairline bg-white px-4 text-xs font-medium text-ink hover:bg-subtle"
                  >
                    {t.modals.cancel}
                  </button>
                  <button
                    type="submit"
                    className="h-9 rounded-lg bg-rail px-4 text-xs font-medium text-white hover:bg-rail-hover"
                  >
                    {t.modals.glossary.saveMessageBtn}
                  </button>
                </div>
              </form>
            )}

            {activeTab === "forbidden" && (
              <form onSubmit={handleAddForbidden} className="space-y-4 p-6">
                <div>
                  <label
                    htmlFor="forbidden-term-input"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.modals.glossary.forbiddenLabel}
                  </label>
                  <input
                    id="forbidden-term-input"
                    type="text"
                    required
                    value={forbiddenTerm}
                    onChange={(e) => setForbiddenTerm(e.target.value)}
                    placeholder={t.modals.glossary.forbiddenPlaceholder}
                    className="h-10 w-full rounded-lg border border-control bg-white px-3.5 text-sm text-ink focus:border-rail"
                  />
                </div>
                <div>
                  <label
                    htmlFor="forbidden-reason-input"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    {t.modals.glossary.reasonLabel}
                  </label>
                  <textarea
                    id="forbidden-reason-input"
                    rows={2}
                    value={forbiddenReason}
                    onChange={(e) => setForbiddenReason(e.target.value)}
                    placeholder={t.modals.glossary.reasonPlaceholder}
                    className="w-full rounded-lg border border-control bg-white px-3.5 py-2 text-sm text-ink focus:border-rail"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="h-9 rounded-lg border border-hairline bg-white px-4 text-xs font-medium text-ink hover:bg-subtle"
                  >
                    {t.modals.cancel}
                  </button>
                  <button
                    type="submit"
                    className="h-9 rounded-lg bg-rail px-4 text-xs font-medium text-white hover:bg-rail-hover"
                  >
                    {t.modals.glossary.addListBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: Terminology Table */}
      {activeTab === "terminology" && (
        <div role="tabpanel" className="space-y-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-white/80 px-4 py-3 text-xs leading-relaxed text-muted">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-rail"
              aria-hidden="true"
            />
            <p>{t.glossary.terminologyHelp}</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
            {filteredGlossary.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted">
                {normalizedQuery
                  ? `No terminology rules matching "${searchQuery}".`
                  : t.glossary.emptyTerms}
              </div>
            ) : (
            <table className="w-full min-w-[580px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-hairline bg-subtle/60 text-xs font-medium text-muted">
                  <th className="w-52 px-5 py-3">{t.modals.glossary.colPreferred}</th>
                  <th className="w-44 px-5 py-3">{t.modals.glossary.colAvoid}</th>
                  <th className="px-5 py-3">{t.modals.glossary.colContext}</th>
                  <th className="w-24 px-5 py-3 text-right">{t.modals.glossary.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredGlossary.map((item) => {
                  const isEditing = editingGlossId === item.id;
                  if (isEditing) {
                    return (
                      <tr key={item.id} className="bg-subtle/40">
                        <td className="px-5 py-3">
                          <input
                            type="text"
                            aria-label="Preferred term"
                            value={editGlossDraft.preferredTerm}
                            onChange={(e) =>
                              setEditGlossDraft({
                                ...editGlossDraft,
                                preferredTerm: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-sm text-ink"
                          />
                        </td>
                        <td className="px-5 py-3">
                          <input
                            type="text"
                            aria-label="Avoided term"
                            value={editGlossDraft.avoidedTerm}
                            onChange={(e) =>
                              setEditGlossDraft({
                                ...editGlossDraft,
                                avoidedTerm: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-sm text-ink"
                          />
                        </td>
                        <td className="px-5 py-3">
                          <input
                            type="text"
                            aria-label="Context note"
                            value={editGlossDraft.contextNote}
                            onChange={(e) =>
                              setEditGlossDraft({
                                ...editGlossDraft,
                                contextNote: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-sm text-ink"
                          />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                updateGlossaryTerm(item.id, editGlossDraft);
                                setEditingGlossId(null);
                                notify("Term updated.");
                              }}
                              aria-label="Save term"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rail text-white hover:bg-rail-hover"
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingGlossId(null)}
                              aria-label="Cancel edit"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-white text-muted hover:text-ink"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={item.id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-4">
                        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-medium text-emerald-900">
                          {item.preferredTerm}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-block rounded-full bg-red-50 px-3 py-1 text-[13px] text-red-800 line-through">
                          {item.avoidedTerm}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[13.5px] leading-relaxed text-muted">
                        {item.contextNote || "No note"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGlossId(item.id);
                              setEditGlossDraft({
                                preferredTerm: item.preferredTerm,
                                avoidedTerm: item.avoidedTerm,
                                contextNote: item.contextNote,
                              });
                            }}
                            aria-label={`Edit ${item.preferredTerm}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDeleteRule({
                                type: "term",
                                id: item.id,
                                label: item.preferredTerm,
                              })
                            }
                            aria-label={`Delete ${item.preferredTerm}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          </div>
        </div>
      )}

      {/* TAB 2: Key Messages Table */}
      {activeTab === "key_messages" && (
        <div role="tabpanel" className="space-y-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-white/80 px-4 py-3 text-xs leading-relaxed text-muted">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-rail"
              aria-hidden="true"
            />
            <p>{t.glossary.keyMessagesHelp}</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
          {filteredMessages.length === 0 ? (
            <div className="p-12 text-center text-sm text-muted">
              {normalizedQuery
                ? `No key messages matching "${searchQuery}".`
                : t.glossary.emptyMessages}
            </div>
          ) : (
            <table className="w-full min-w-[540px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-hairline bg-subtle/60 text-xs font-medium text-muted">
                  <th className="w-60 px-5 py-3">{t.modals.glossary.colTitle}</th>
                  <th className="px-5 py-3">{t.modals.glossary.colDetail}</th>
                  <th className="w-24 px-5 py-3 text-right">{t.modals.glossary.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredMessages.map((msg) => {
                  const isEditing = editingMsgId === msg.id;
                  if (isEditing) {
                    return (
                      <tr key={msg.id} className="bg-subtle/40">
                        <td className="px-5 py-3">
                          <input
                            type="text"
                            aria-label="Message title"
                            value={editMsgDraft.title}
                            onChange={(e) =>
                              setEditMsgDraft({
                                ...editMsgDraft,
                                title: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-sm text-ink"
                          />
                        </td>
                        <td className="px-5 py-3">
                          <input
                            type="text"
                            aria-label="Message detail"
                            value={editMsgDraft.detail}
                            onChange={(e) =>
                              setEditMsgDraft({
                                ...editMsgDraft,
                                detail: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-lg border border-control bg-white px-2.5 text-sm text-ink"
                          />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                updateKeyMessage(msg.id, editMsgDraft);
                                setEditingMsgId(null);
                                notify("Key message updated.");
                              }}
                              aria-label="Save message"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rail text-white hover:bg-rail-hover"
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingMsgId(null)}
                              aria-label="Cancel edit"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-white text-muted hover:text-ink"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={msg.id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-4 font-semibold text-ink">
                        {msg.title}
                      </td>
                      <td className="px-5 py-4 text-[13.5px] leading-relaxed text-muted">
                        {msg.detail}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsgId(msg.id);
                              setEditMsgDraft({
                                title: msg.title,
                                detail: msg.detail,
                              });
                            }}
                            aria-label={`Edit ${msg.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDeleteRule({
                                type: "message",
                                id: msg.id,
                                label: msg.title,
                              })
                            }
                            aria-label={`Delete ${msg.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          </div>
        </div>
      )}

      {/* TAB 3: Forbidden List Table */}
      {activeTab === "forbidden" && (
        <div role="tabpanel" className="space-y-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-white/80 px-4 py-3 text-xs leading-relaxed text-muted">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-rail"
              aria-hidden="true"
            />
            <p>{t.glossary.forbiddenHelp}</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
            {filteredForbidden.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted">
                {normalizedQuery
                  ? `No forbidden phrases matching "${searchQuery}".`
                  : t.glossary.emptyForbidden}
              </div>
            ) : (
            <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-hairline bg-subtle/60 text-xs font-medium text-muted">
                  <th className="w-56 px-5 py-3">{t.modals.glossary.colBlocked}</th>
                  <th className="px-5 py-3">{t.modals.glossary.colReason}</th>
                  <th className="w-20 px-5 py-3 text-right">{t.modals.glossary.colRemove}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredForbidden.map((fw) => (
                  <tr key={fw.id} className="transition hover:bg-canvas/70">
                    <td className="px-5 py-4">
                      <span className="inline-block rounded-full bg-red-50 px-3 py-1 font-mono text-xs font-semibold text-red-800">
                        {fw.term}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[13.5px] leading-relaxed text-muted">
                      {fw.reason || "Blocked by brand policy"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDeleteRule({
                            type: "forbidden",
                            id: fw.id,
                            label: fw.term,
                          })
                        }
                        aria-label={`Delete ${fw.term}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Link
          href="/checker"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-rail-ink transition hover:bg-rail-soft"
        >
          {t.glossary.nextChecker}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ConfirmDialog
        open={pendingDeleteRule !== null}
        title={
          pendingDeleteRule?.type === "term"
            ? uiLanguage === "id"
              ? "Hapus pasangan istilah?"
              : "Delete terminology pair?"
            : pendingDeleteRule?.type === "message"
              ? uiLanguage === "id"
                ? "Hapus pesan kunci?"
                : "Delete key message?"
              : uiLanguage === "id"
                ? "Hapus kata terlarang?"
                : "Delete forbidden phrase?"
        }
        description={
          pendingDeleteRule
            ? uiLanguage === "id"
              ? `Aturan "${pendingDeleteRule.label}" akan dihapus dari glosarium brand ini.`
              : `"${pendingDeleteRule.label}" will be removed from this brand's rules.`
            : ""
        }
        confirmLabel={uiLanguage === "id" ? "Hapus" : "Delete"}
        cancelLabel={t.modals.cancel}
        onConfirm={() => {
          if (!pendingDeleteRule) return;
          if (pendingDeleteRule.type === "term") {
            deleteGlossaryTerm(pendingDeleteRule.id);
            notify(
              uiLanguage === "id" ? "Istilah dihapus." : "Term removed."
            );
          } else if (pendingDeleteRule.type === "message") {
            deleteKeyMessage(pendingDeleteRule.id);
            notify(
              uiLanguage === "id"
                ? "Pesan kunci dihapus."
                : "Key message removed."
            );
          } else {
            deleteForbiddenWord(pendingDeleteRule.id);
            notify(
              uiLanguage === "id"
                ? `"${pendingDeleteRule.label}" dihapus.`
                : `"${pendingDeleteRule.label}" removed.`
            );
          }
          setPendingDeleteRule(null);
        }}
        onCancel={() => setPendingDeleteRule(null)}
      />
    </div>
  );
}
