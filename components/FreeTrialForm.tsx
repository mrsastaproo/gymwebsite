"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, RotateCcw, ShieldAlert } from "lucide-react";
import { gymConfig } from "@/config/gym";

type FormValues = {
  name: string;
  phone: string;
  preferredTime: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  name: "",
  phone: "",
  preferredTime: "",
};

export function FreeTrialForm() {
  const { fields, validation, submitLabel, disclaimer, successTitle, successBody, resetLabel } =
    gymConfig.copy.freeTrial;

  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedData, setSubmittedData] = useState<FormValues | null>(null);

  function validate(next: FormValues): FormErrors {
    const nextErrors: FormErrors = {};
    const trimmedName = next.name.trim();
    const digitsOnly = next.phone.replace(/\D/g, "");

    if (!trimmedName) {
      nextErrors.name = validation.nameRequired;
    } else if (trimmedName.length < 2) {
      nextErrors.name = validation.nameShort;
    }

    if (!next.phone.trim()) {
      nextErrors.phone = validation.phoneRequired;
    } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      nextErrors.phone = validation.phoneInvalid;
    }

    if (!next.preferredTime) {
      nextErrors.preferredTime = validation.timeRequired;
    }

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // Demo mode only: no network request or persistence happens here.
    setSubmittedData({
      name: values.name.trim(),
      phone: values.phone.trim(),
      preferredTime: values.preferredTime,
    });
  }

  function handleReset() {
    setValues(initialValues);
    setErrors({});
    setSubmittedData(null);
  }

  if (submittedData) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="accent-tint-border rounded-2xl border bg-surface-elevated p-6 sm:p-8"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground uppercase">
          {successTitle}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
          {successBody}
        </p>

        <dl className="mt-5 grid gap-3 rounded-xl border border-border bg-background/70 p-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted">Name</dt>
            <dd className="font-semibold text-foreground">{submittedData.name}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted">Phone</dt>
            <dd className="font-semibold text-foreground">{submittedData.phone}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted">Preferred Time</dt>
            <dd className="font-semibold text-foreground">
              {submittedData.preferredTime}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-background/50 p-3 text-xs text-muted">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            Nothing was sent to any server, email, WhatsApp, or database. This
            preview validates client-side only.
          </span>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:border-accent/50 sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" />
          {resetLabel}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-border bg-surface-elevated p-6 sm:p-8"
    >
      <div className="flex flex-col gap-5">
        <div>
          <label
            htmlFor="trial-name"
            className="mb-2 block text-xs font-semibold tracking-wider text-foreground uppercase"
          >
            {fields.nameLabel}
          </label>
          <input
            id="trial-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder={fields.namePlaceholder}
            value={values.name}
            onChange={(e) => {
              const name = e.target.value;
              setValues((prev) => ({ ...prev, name }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "trial-name-error" : undefined}
            className={`min-h-12 w-full rounded-lg border bg-background px-4 text-sm text-foreground placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none ${
              errors.name ? "border-red-400" : "border-border"
            }`}
          />
          {errors.name ? (
            <p
              id="trial-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-400"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="trial-phone"
            className="mb-2 block text-xs font-semibold tracking-wider text-foreground uppercase"
          >
            {fields.phoneLabel}
          </label>
          <input
            id="trial-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder={fields.phonePlaceholder}
            value={values.phone}
            onChange={(e) => {
              const phone = e.target.value;
              setValues((prev) => ({ ...prev, phone }));
              if (errors.phone) {
                setErrors((prev) => ({ ...prev, phone: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "trial-phone-error" : undefined}
            className={`min-h-12 w-full rounded-lg border bg-background px-4 text-sm text-foreground placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none ${
              errors.phone ? "border-red-400" : "border-border"
            }`}
          />
          {errors.phone ? (
            <p
              id="trial-phone-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-400"
            >
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="trial-time"
            className="mb-2 block text-xs font-semibold tracking-wider text-foreground uppercase"
          >
            {fields.timeLabel}
          </label>
          <select
            id="trial-time"
            name="preferredTime"
            value={values.preferredTime}
            onChange={(e) => {
              const preferredTime = e.target.value;
              setValues((prev) => ({ ...prev, preferredTime }));
              if (errors.preferredTime) {
                setErrors((prev) => ({ ...prev, preferredTime: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.preferredTime)}
            aria-describedby={errors.preferredTime ? "trial-time-error" : undefined}
            className={`min-h-12 w-full rounded-lg border bg-background px-4 text-sm text-foreground transition-colors focus:border-accent focus:outline-none ${
              errors.preferredTime ? "border-red-400" : "border-border"
            } ${!values.preferredTime ? "text-muted" : "text-foreground"}`}
          >
            <option value="" className="bg-background text-muted">
              {fields.timePlaceholder}
            </option>
            {fields.timeOptions.map((option) => (
              <option
                key={option}
                value={option}
                className="bg-background text-foreground"
              >
                {option}
              </option>
            ))}
          </select>
          {errors.preferredTime ? (
            <p
              id="trial-time-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-400"
            >
              {errors.preferredTime}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-accent px-6 text-sm font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90"
        >
          {submitLabel}
        </button>

        <p className="text-center text-xs text-muted">{disclaimer}</p>
      </div>
    </form>
  );
}
