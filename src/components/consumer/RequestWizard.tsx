"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RequestFlowHeader } from "@/components/consumer/RequestFlowHeader";
import { IntakeQuestionField, type IntakeQuestionFromApi } from "@/components/consumer/IntakeQuestionField";
import { trackEvent } from "@/lib/analytics";
import { stripParenthetical } from "@/lib/utils";
import type { ServiceCategory, Subcategory } from "@prisma/client";

type CatWithSubs = ServiceCategory & { subcategories: Subcategory[] };

const FLOW_STEPS = ["category", "subcategory", "intake", "contact", "review"] as const;

function parseDisplayIf(displayIfJson: string | null): { fieldKey: string; op: string; value: unknown } | null {
  if (!displayIfJson) return null;
  try {
    const o = JSON.parse(displayIfJson) as { fieldKey?: string; op?: string; value?: unknown };
    return o?.fieldKey ? { fieldKey: o.fieldKey, op: o.op ?? "EQUALS", value: o.value } : null;
  } catch {
    return null;
  }
}

function shouldShowQuestion(
  question: IntakeQuestionFromApi,
  answers: Record<string, string>
): boolean {
  const cond = parseDisplayIf(question.displayIf);
  if (!cond) return true;
  const answer = answers[cond.fieldKey];
  if (cond.op === "EQUALS") return String(answer) === String(cond.value);
  return false;
}

export function RequestWizard({
  initialZip,
  initialCategorySlug,
  initialSubcategorySlug,
  categories,
}: {
  initialZip: string;
  initialCategorySlug: string;
  initialSubcategorySlug: string;
  categories: CatWithSubs[];
}) {
  const router = useRouter();
  const [step, setStep] = useState<(typeof FLOW_STEPS)[number]>(() => {
    if (initialCategorySlug && initialSubcategorySlug) return "intake";
    if (initialCategorySlug) return "subcategory";
    return "category";
  });
  const [zip, setZip] = useState(initialZip);
  const [categorySlug, setCategorySlug] = useState(initialCategorySlug);
  const [subcategorySlug, setSubcategorySlug] = useState(initialSubcategorySlug);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [contact, setContact] = useState({ name: "", phone: "", email: "", address: "" });
  const [intakeQuestions, setIntakeQuestions] = useState<IntakeQuestionFromApi[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const category = categories.find((c) => c.slug === categorySlug);
  const subcategory = category?.subcategories.find((s) => s.slug === subcategorySlug);

  const visibleQuestions = (() => {
    const filtered = intakeQuestions.filter((q) => {
      if (!shouldShowQuestion(q, answers)) return false;
      const key = q.key ?? (q as { id?: string }).id ?? "";
      if (zip.length === 5 && key === "zip") return false;
      return true;
    });
    const seenKeys = new Set<string>();
    const seenLabels = new Set<string>();
    const deduped = filtered.filter((q) => {
      const key = q.key ?? (q as { id?: string }).id ?? "";
      if (seenKeys.has(key)) return false;
      const labelNorm = (q.label ?? "").trim().toLowerCase();
      if (labelNorm && seenLabels.has(labelNorm)) return false;
      seenKeys.add(key);
      if (labelNorm) seenLabels.add(labelNorm);
      return true;
    });
    // Contact & address are on a single contact slide only — never show as intake slides
    const contactOnlyKeys = new Set([
      "address",
      "name",
      "phone",
      "email",
      "contact_name",
      "contact_phone",
      "contact_email",
      "full_name",
      "service_address",
    ]);
    return deduped.filter((q) => {
      const key = (q.key ?? (q as { id?: string }).id ?? "").toLowerCase();
      return !contactOnlyKeys.has(key);
    });
  })();
  const currentQuestion = visibleQuestions[questionIndex];
  const isLastQuestion = questionIndex >= visibleQuestions.length - 1;

  const requestUrl = zip ? `/request?zip=${zip}` : "/request";

  const progressPercent =
    step === "category"
      ? 20
      : step === "subcategory"
        ? 40
        : step === "intake"
          ? visibleQuestions.length
            ? 40 + (30 * (questionIndex + 1)) / visibleQuestions.length
            : 70
          : step === "contact"
            ? 90
            : 100;

  useEffect(() => {
    if (step !== "intake" || !categorySlug || !subcategorySlug) return;
    let cancelled = false;
    setQuestionsLoading(true);
    fetch(
      `/api/taxonomy/questions?categorySlug=${encodeURIComponent(categorySlug)}&subcategorySlug=${encodeURIComponent(subcategorySlug)}`
    )
      .then((r) => r.json())
      .then((data: { questions?: IntakeQuestionFromApi[] }) => {
        if (cancelled) return;
        setQuestionsLoading(false);
        if (!data.questions?.length) {
          setIntakeQuestions([]);
          setQuestionIndex(0);
          return;
        }
        setIntakeQuestions(
          data.questions.map((q) => ({
            ...q,
            key: q.key ?? (q as { id?: string }).id ?? "",
          }))
        );
        setQuestionIndex(0);
      })
      .catch(() => {
        if (!cancelled) setQuestionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [step, categorySlug, subcategorySlug]);

  const goToCategory = useCallback(() => setStep("category"), []);
  const goToSubcategory = useCallback(() => setStep("subcategory"), []);
  const goBack = useCallback(() => {
    if (step === "subcategory") goToCategory();
    else if (step === "intake") goToSubcategory();
    else if (step === "contact") {
      if (visibleQuestions.length > 0) setQuestionIndex(visibleQuestions.length - 1);
      setStep("intake");
    } else if (step === "review") setStep("contact");
  }, [step, visibleQuestions.length]);

  const handleSelectCategory = (slug: string) => {
    setCategorySlug(slug);
    setSubcategorySlug("");
    setStep("subcategory");
  };

  const handleSelectSubcategory = (slug: string) => {
    setSubcategorySlug(slug);
    setStep("intake");
  };

  const handleIntakeNext = () => {
    if (isLastQuestion) setStep("contact");
    else setQuestionIndex((i) => i + 1);
  };

  const handleIntakeBack = () => {
    if (questionIndex > 0) setQuestionIndex((i) => i - 1);
    else setStep("subcategory");
  };

  const handleAnswerChange = (val: string) => {
    if (!currentQuestion) return;
    const key = currentQuestion.key;
    setAnswers((a) => ({ ...a, [key]: val }));
    if (currentQuestion.type === "select") {
      setTimeout(() => {
        if (isLastQuestion) setStep("contact");
        else setQuestionIndex((i) => i + 1);
      }, 0);
    }
  };

  const handleSubmit = async () => {
    if (!zip || zip.length !== 5 || !categorySlug || !subcategorySlug) {
      return;
    }
    setSubmitting(true);
    trackEvent("wizard_submit", { category: categorySlug, subcategory: subcategorySlug });
    try {
      const timeParts = answers.time_window?.split("|") ?? [];
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug,
          subcategorySlug,
          zip,
          answers,
          contact: contact.name || contact.phone || contact.email ? { name: contact.name, phone: contact.phone, email: contact.email } : undefined,
          address: (contact.address || answers.address) ?? undefined,
          urgency: answers.urgency ?? undefined,
          scheduleFrom: (answers.scheduleFrom ?? timeParts[0]) ?? undefined,
          scheduleTo: (answers.scheduleTo ?? timeParts[1]) ?? undefined,
          photoUrls: answers.photos ? [answers.photos] : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to submit");
      trackEvent("request_submitted", { requestId: data.id }, { requestId: data.id });
      router.push(`/request/${data.requestId ?? data.id}`);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {step !== "category" && (
        <RequestFlowHeader
          title={
            step === "subcategory"
              ? stripParenthetical(category?.name ?? "Service")
              : step === "intake"
                ? stripParenthetical(subcategory?.name ?? "Details")
                : step === "contact"
                  ? "Contact information"
                  : "Review your request"
          }
          showChangeSearch={step === "subcategory" || step === "intake" || step === "contact" || step === "review"}
          onBack={goBack}
          onChangeSearch={step === "subcategory" ? goToCategory : step === "intake" ? goToSubcategory : goToSubcategory}
          progressPercent={progressPercent}
          requestUrl={requestUrl}
        />
      )}

      {step === "category" && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">What do you need help with?</h2>
          {!zip && (
            <div>
              <Label>ZIP code</Label>
              <Input
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                placeholder="30303"
                maxLength={5}
                className="input-field mt-1"
              />
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCategory(c.slug)}
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-[var(--ally-accent)] hover:shadow"
              >
                <span className="font-medium text-gray-900">{stripParenthetical(c.name)}</span>
                <span className="text-gray-400">→</span>
              </button>
            ))}
          </div>
          )}
        </div>
      )}

      {step === "subcategory" && !category && (
        <div className="space-y-4">
          <p className="text-gray-600">Category not found. Please choose again.</p>
          <Button onClick={goToCategory}>Choose category</Button>
        </div>
      )}

      {step === "subcategory" && category && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Choose a service</h2>
          <div className="space-y-1 rounded-lg border border-gray-200 bg-white overflow-hidden">
            {category.subcategories.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectSubcategory(s.slug)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
              >
                <span className="h-4 w-4 rounded-full border-2 border-gray-300" />
                <span className="text-gray-900">{s.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "intake" && currentQuestion && (
        <>
          <div className="min-h-[200px] pb-24 sm:pb-0">
            <IntakeQuestionField
              question={currentQuestion}
              value={answers[currentQuestion.key] ?? ""}
              onChange={handleAnswerChange}
            />
          </div>
          <div className="mt-8 hidden gap-3 sm:mt-10 sm:flex">
            <Button variant="secondary" onClick={handleIntakeBack} className="flex-1">
              Back
            </Button>
            <Button onClick={handleIntakeNext} className="flex-1">
              Next
            </Button>
          </div>
          <div className="fixed bottom-0 left-0 right-0 flex gap-3 border-t border-gray-200 bg-white p-4 sm:hidden z-10">
            <Button variant="secondary" onClick={handleIntakeBack} className="flex-1">
              Back
            </Button>
            <Button onClick={handleIntakeNext} className="flex-1">
              Next
            </Button>
          </div>
        </>
      )}

      {step === "intake" && !currentQuestion && !questionsLoading && visibleQuestions.length === 0 && (
        <div className="space-y-4">
          <p className="text-gray-600">No additional questions.</p>
          <Button onClick={() => setStep("contact")}>Continue</Button>
        </div>
      )}

      {step === "intake" && questionsLoading && (
        <div className="py-12 text-center text-gray-500">Loading questions...</div>
      )}

      {step === "contact" && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Contact & service address</h2>
          <div className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input
                value={contact.name}
                onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                placeholder="Your name"
                className="input-field mt-1"
              />
            </div>
            <div>
              <Label>Phone number</Label>
              <Input
                type="tel"
                value={contact.phone}
                onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
                placeholder="(555) 123-4567"
                className="input-field mt-1"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={contact.email}
                onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                placeholder="you@example.com"
                className="input-field mt-1"
              />
            </div>
            <div>
              <Label>Service address</Label>
              <Input
                value={contact.address}
                onChange={(e) => setContact((c) => ({ ...c, address: e.target.value }))}
                placeholder="Street, city, state"
                className="input-field mt-1"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={goBack} className="flex-1">
              Back
            </Button>
            <Button onClick={() => setStep("review")} className="flex-1">
              Next
            </Button>
          </div>
        </div>
      )}

      {step === "review" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-2">
            <p className="font-medium text-gray-900">{stripParenthetical(category?.name ?? "")} → {stripParenthetical(subcategory?.name ?? "")}</p>
            <p className="text-sm text-gray-500">ZIP: {zip}</p>
            {(contact.name || contact.phone || contact.email) && (
              <p className="text-sm text-gray-600">
                Contact: {[contact.name, contact.phone, contact.email].filter(Boolean).join(" · ")}
              </p>
            )}
            {(contact.address || answers.address) && (
              <p className="text-sm text-gray-600">Address: {contact.address || answers.address}</p>
            )}
            {Object.keys(answers).filter((k) => answers[k]).length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Your answers</p>
                <ul className="text-sm text-gray-700 space-y-1">
                  {Object.entries(answers)
                    .filter(([, v]) => v)
                    .map(([k, v]) => {
                      const label = intakeQuestions.find((q) => (q.key ?? q.id) === k)?.label ?? k;
                      return (
                        <li key={k}>
                          <span className="text-gray-500">{label}:</span> {String(v)}
                        </li>
                      );
                    })}
                </ul>
              </div>
            )}
          </div>
          <Button className="w-full" size="lg" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit request"}
          </Button>
        </div>
      )}

      {step === "category" && (
        <div className="pt-4">
          <Link href="/" className="text-sm text-[var(--ally-accent)] hover:underline">
            ← Back to home
          </Link>
        </div>
      )}
    </div>
  );
}
