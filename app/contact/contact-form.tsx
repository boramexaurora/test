"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

type FormValues = {
  name: string;
  phone: string;
  email: string;
  message: string;
};

type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 1000;

const EMPTY_VALUES: FormValues = { name: "", phone: "", email: "", message: "" };

// 숫자만 남기고 010-1234-5678 / 02-123-4567 형태로 하이픈을 넣는다.
function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.startsWith("02")) {
    if (digits.length <= 2) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
    if (digits.length <= 9)
      return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`;
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}`;
  }
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length <= 10)
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

function validateField(name: FieldName, value: string): string | undefined {
  const v = value.trim();
  switch (name) {
    case "name":
      if (!v) return "이름을 입력해 주세요.";
      if (v.length < 2) return "이름은 2자 이상 입력해 주세요.";
      return;
    case "phone":
      if (!v) return "전화번호를 입력해 주세요.";
      if (!/^0\d{1,2}-\d{3,4}-\d{4}$/.test(v))
        return "올바른 전화번호 형식이 아닙니다. (예: 010-1234-5678)";
      return;
    case "email":
      if (!v) return "이메일을 입력해 주세요.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
        return "올바른 이메일 형식이 아닙니다.";
      return;
    case "message":
      if (!v) return "문의 내용을 입력해 주세요.";
      if (v.length < MESSAGE_MIN)
        return `문의 내용은 ${MESSAGE_MIN}자 이상 입력해 주세요.`;
      return;
  }
}

function validateAll(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  (Object.keys(values) as FieldName[]).forEach((key) => {
    const error = validateField(key, values[key]);
    if (error) errors[key] = error;
  });
  return errors;
}

const inputBase =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:ring-2 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500";
const inputOk =
  "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/10 dark:border-zinc-700 dark:focus:border-zinc-300 dark:focus:ring-zinc-300/20";
const inputError =
  "border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-400";

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const name = e.target.name as FieldName;
    const value = name === "phone" ? formatPhone(e.target.value) : e.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  }

  function handleBlur(
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const name = e.target.name as FieldName;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values[name]) }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors = validateAll(values);
    setErrors(nextErrors);
    setTouched({ name: true, phone: true, email: true, message: true });

    const firstInvalid = (Object.keys(nextErrors) as FieldName[])[0];
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    // 백엔드 연동 전: 전송 중 상태만 잠깐 보여준다.
    setStatus("submitting");
    await new Promise((resolve) => setTimeout(resolve, 800));
    setStatus("done");
  }

  function handleReset() {
    setValues(EMPTY_VALUES);
    setErrors({});
    setTouched({});
    setStatus("idle");
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-6 w-6" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          문의가 접수되었습니다
        </h2>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {values.name}님, 남겨 주신 내용을 확인한 뒤 {values.email}(으)로 답변드리겠습니다.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-6 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          새 문의 작성
        </button>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <Field id="contact-name" label="이름" error={errors.name}>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="홍길동"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={`${inputBase} ${errors.name ? inputError : inputOk}`}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="contact-phone" label="전화번호" error={errors.phone}>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="010-1234-5678"
            value={values.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            className={`${inputBase} ${errors.phone ? inputError : inputOk}`}
          />
        </Field>

        <Field id="contact-email" label="이메일" error={errors.email}>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={`${inputBase} ${errors.email ? inputError : inputOk}`}
          />
        </Field>
      </div>

      <Field
        id="contact-message"
        label="문의 내용"
        error={errors.message}
        aside={
          <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {values.message.length} / {MESSAGE_MAX}
          </span>
        }
      >
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={MESSAGE_MAX}
          placeholder="문의하실 내용을 자세히 적어 주세요."
          value={values.message}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={`${inputBase} resize-y ${errors.message ? inputError : inputOk}`}
        />
      </Field>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-3 font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {submitting && (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {submitting ? "보내는 중…" : "문의 보내기"}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  aside,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label
          htmlFor={id}
          className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          {label}
          <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>
        </label>
        {aside}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
