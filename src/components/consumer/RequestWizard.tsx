"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import * as Progress from "@radix-ui/react-progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import type { ServiceCategory, Subcategory } from "@prisma/client";

type CatWithSubs = ServiceCategory & { subcategories: Subcategory[] };

const STEPS = [
  "zip_category",
  "service_questions",
  "schedule",
  "contact",
  "review",
] as const;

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
  const [stepIndex, setStepIndex] = useState(0);
  const [zip, setZip] = useState(initialZip);
  const [categorySlug, setCategorySlug] = useState(initialCategorySlug);
  const [subcategorySlug, setSubcategorySlug] = useState(initialSubcategorySlug);
  const [urgency, setUrgency] = useState<string>("this_week");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scheduleFrom, setScheduleFrom] = useState("");
  const [scheduleTo, setScheduleTo] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const category = categories.find((c) => c.slug === categorySlug);
  const subcategory = category?.subcategories.find((s) => s.slug === subcategorySlug);

  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const handleNext = useCallback(() => {
    if (stepIndex < STEPS.length - 1) setStepIndex((i) => i + 1);
  }, [stepIndex]);

  const handleBack = useCallback(() => {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  }, [stepIndex]);

  const handleSubmit = async () => {
    if (!zip || !categorySlug || !subcategorySlug || !subcategory) {
      return;
    }
    setSubmitting(true);
    trackEvent("wizard_start", { category: categorySlug, subcategory: subcategorySlug });
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zip,
          categorySlug,
          subcategorySlug,
          urgency,
          answers,
          scheduleFrom: scheduleFrom || null,
          scheduleTo: scheduleTo || null,
          address,
          email,
          name,
          phone,
          photoUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to submit");
      trackEvent("request_submitted", { requestId: data.id }, { requestId: data.id });
      router.push(`/request/${data.id}`);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <Progress.Root value={progress} className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <Progress.Indicator
          className="h-full bg-ally-primary transition-transform duration-300"
          style={{ width: `${progress}%` }}
        />
      </Progress.Root>

      {STEPS[stepIndex] === "zip_category" && (
        <div className="space-y-6">
          <div>
            <Label>ZIP code</Label>
            <Input
              value={zip}
              onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
              placeholder="30303"
              maxLength={5}
            />
          </div>
          <div>
            <Label>Service category</Label>
            <select
              className="input-field"
              value={categorySlug}
              onChange={(e) => {
                setCategorySlug(e.target.value);
                setSubcategorySlug("");
              }}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          {category && (
            <div>
              <Label>Service</Label>
              <select
                className="input-field"
                value={subcategorySlug}
                onChange={(e) => setSubcategorySlug(e.target.value)}
              >
                <option value="">Select service</option>
                {category.subcategories.map((s) => (
                  <option key={s.id} value={s.slug}>{s.name}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <Label>Urgency</Label>
            <select className="input-field" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
              <option value="asap">ASAP</option>
              <option value="this_week">This week</option>
              <option value="flexible">Flexible</option>
            </select>
          </div>
        </div>
      )}

      {STEPS[stepIndex] === "service_questions" && subcategory && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">A few details help pros give you better quotes.</p>
          {(subcategory as { intakeQuestions?: { key: string; label: string; type: string; options?: string | null }[] }).intakeQuestions?.map((q) => (
            <div key={q.key}>
              <Label>{q.label}</Label>
              {q.type === "photo" ? (
                <p className="text-sm text-gray-500">You can upload photos after submitting.</p>
              ) : q.type === "select" && q.options ? (
                <select
                  className="input-field"
                  value={answers[q.key] ?? ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.key]: e.target.value }))}
                >
                  <option value="">Select...</option>
                  {(function () {
                    try {
                      const opts = JSON.parse(q.options as string);
                      return Array.isArray(opts) ? opts.map((opt: string) => (
                        <option key={opt} value={opt}>{opt}</option>
                      )) : null;
                    } catch {
                      return null;
                    }
                  })()}
                </select>
              ) : (
                <Input
                  value={answers[q.key] ?? ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.key]: e.target.value }))}
                  placeholder={q.label}
                />
              )}
            </div>
          )) ?? null}
          <div>
            <Label>Address (street, city)</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Atlanta" />
          </div>
        </div>
      )}

      {STEPS[stepIndex] === "schedule" && (
        <div className="space-y-4">
          <div>
            <Label>Preferred start date</Label>
            <Input type="date" value={scheduleFrom} onChange={(e) => setScheduleFrom(e.target.value)} />
          </div>
          <div>
            <Label>Preferred end date</Label>
            <Input type="date" value={scheduleTo} onChange={(e) => setScheduleTo(e.target.value)} />
          </div>
        </div>
      )}

      {STEPS[stepIndex] === "contact" && (
        <div className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <Label>Phone</Label>
            <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(555) 123-4567" />
          </div>
        </div>
      )}

      {STEPS[stepIndex] === "review" && (
        <div className="card p-6 space-y-2">
          <p><strong>ZIP:</strong> {zip}</p>
          <p><strong>Service:</strong> {category?.name} → {subcategory?.name}</p>
          <p><strong>Urgency:</strong> {urgency}</p>
          <p><strong>Address:</strong> {address || "—"}</p>
          <p><strong>Schedule:</strong> {scheduleFrom || "—"} to {scheduleTo || "—"}</p>
          <p><strong>Contact:</strong> {name}, {email}, {phone}</p>
        </div>
      )}

      <div className="flex justify-between pt-4">
        <Button variant="ghost" onClick={handleBack} disabled={stepIndex === 0}>
          Back
        </Button>
        {STEPS[stepIndex] !== "review" ? (
          <Button onClick={handleNext}>Next</Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit request"}
          </Button>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t sm:hidden">
        <Button className="w-full" onClick={stepIndex < STEPS.length - 1 ? handleNext : handleSubmit} disabled={submitting}>
          {STEPS[stepIndex] === "review" ? "Submit request" : "Next"}
        </Button>
      </div>
    </div>
  );
}
