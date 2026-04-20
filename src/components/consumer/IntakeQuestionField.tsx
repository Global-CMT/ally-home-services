"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type IntakeQuestionFromApi = {
  id: string;
  key: string;
  label: string;
  helpText: string | null;
  type: string;
  options: string | null;
  required: boolean;
  validation: string | null;
  displayIf: string | null;
};

function parseOptions(optionsJson: string | null): { value: string; label: string }[] {
  if (!optionsJson) return [];
  try {
    const parsed = JSON.parse(optionsJson) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((o) =>
      typeof o === "object" && o !== null && "value" in o && "label" in o
        ? { value: String((o as { value: string }).value), label: String((o as { label: string }).label) }
        : { value: String(o), label: String(o) }
    );
  } catch {
    return [];
  }
}

export function IntakeQuestionField({
  question,
  value,
  onChange,
}: {
  question: IntakeQuestionFromApi;
  value: string;
  onChange: (value: string) => void;
}) {
  const options = parseOptions(question.options);
  const key = question.key ?? question.id;
  const isMultiselect =
    question.type === "multiselect" || question.type === "multi_select";

  if (question.type === "select") {
    return (
      <div className="space-y-3">
        <p className="text-base font-semibold text-gray-900">{question.label}</p>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <div className="space-y-1 border border-gray-200 rounded-lg overflow-hidden bg-white">
          {options.map((opt) => (
            <label
              key={opt.value}
              className={`
                flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-100 last:border-b-0
                hover:bg-gray-50
                ${value === opt.value ? "bg-[var(--ally-surface)] ring-inset ring-2 ring-[var(--ally-primary)]" : ""}
              `}
            >
              <input
                type="radio"
                name={key}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
                className="h-4 w-4 border-gray-300 text-[var(--ally-primary)] focus:ring-[var(--ally-primary)]"
              />
              <span className="text-gray-900">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (isMultiselect) {
    const selectedSet = new Set(
      value ? value.split(",").map((v) => v.trim()).filter(Boolean) : []
    );
    const toggle = (optValue: string) => {
      const next = new Set(selectedSet);
      if (next.has(optValue)) next.delete(optValue);
      else next.add(optValue);
      onChange([...next].join(","));
    };
    return (
      <div className="space-y-3">
        <p className="text-base font-semibold text-gray-900">{question.label}</p>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <div className="space-y-1 border border-gray-200 rounded-lg overflow-hidden bg-white">
          {options.map((opt) => (
            <label
              key={opt.value}
              className={`
                flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-100 last:border-b-0
                hover:bg-gray-50
                ${selectedSet.has(opt.value) ? "bg-[var(--ally-surface)] ring-inset ring-2 ring-[var(--ally-primary)]" : ""}
              `}
            >
              <input
                type="checkbox"
                name={key}
                value={opt.value}
                checked={selectedSet.has(opt.value)}
                onChange={() => toggle(opt.value)}
                className="h-4 w-4 rounded border-gray-300 text-[var(--ally-primary)] focus:ring-[var(--ally-primary)]"
              />
              <span className="text-gray-900">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "textarea") {
    return (
      <div className="space-y-2">
        <Label className="text-base font-semibold">{question.label}</Label>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.helpText ?? undefined}
          className="input-field min-h-[100px] resize-y"
          rows={4}
        />
      </div>
    );
  }

  if (question.type === "number") {
    let min: number | undefined;
    let max: number | undefined;
    if (question.validation) {
      try {
        const v = JSON.parse(question.validation) as { min?: number; max?: number };
        min = v.min;
        max = v.max;
      } catch {
        // ignore
      }
    }
    return (
      <div className="space-y-2">
        <Label className="text-base font-semibold">{question.label}</Label>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          min={min}
          max={max}
          className="input-field"
        />
      </div>
    );
  }

  if (question.type === "date") {
    return (
      <div className="space-y-2">
        <Label className="text-base font-semibold">{question.label}</Label>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <Input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input-field"
        />
      </div>
    );
  }

  if (question.type === "schedule" || question.type === "time_window") {
    const parts = value.split("|");
    const datePart = parts[0] ?? "";
    const timePart = parts[1] ?? "";
    return (
      <div className="space-y-2">
        <Label className="text-base font-semibold">{question.label}</Label>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="date"
            value={datePart}
            onChange={(e) => onChange(`${e.target.value}|${timePart}`)}
            className="input-field"
          />
          <Input
            type="time"
            value={timePart}
            onChange={(e) => onChange(`${datePart}|${e.target.value}`)}
            className="input-field"
          />
        </div>
        <p className="text-xs text-gray-500">Or describe in &quot;Anything else&quot; later.</p>
      </div>
    );
  }

  if (question.type === "phone") {
    return (
      <div className="space-y-2">
        <Label className="text-base font-semibold">{question.label}</Label>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <Input
          type="tel"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="(555) 123-4567"
          className="input-field"
        />
      </div>
    );
  }

  if (question.type === "email") {
    return (
      <div className="space-y-2">
        <Label className="text-base font-semibold">{question.label}</Label>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <Input
          type="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="you@example.com"
          className="input-field"
        />
      </div>
    );
  }

  if (question.type === "photo" || question.type === "photo_upload") {
    return (
      <div className="space-y-2">
        <Label className="text-base font-semibold">{question.label}</Label>
        {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
        <p className="text-sm text-gray-500 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4">
          You can add photos after submitting, or paste URLs in the notes field.
        </p>
      </div>
    );
  }

  // text, address, zip, default
  return (
    <div className="space-y-2">
      <Label className="text-base font-semibold">{question.label}</Label>
      {question.helpText && <p className="text-sm text-gray-500">{question.helpText}</p>}
      <Input
        type={question.type === "email" ? "email" : "text"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={question.type === "address" ? "Street, city, state" : undefined}
        className="input-field"
      />
    </div>
  );
}
