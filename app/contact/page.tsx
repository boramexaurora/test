import type { Metadata } from "next";
import ContactForm from "./contact-form";

export const metadata: Metadata = {
  title: "문의하기",
  description: "궁금한 점을 남겨 주시면 빠르게 답변드리겠습니다.",
};

export default function ContactPage() {
  return (
    <main className="flex flex-1 items-start justify-center bg-zinc-50 px-4 py-16 dark:bg-zinc-950">
      <div className="w-full max-w-xl">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            문의하기
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            궁금한 점을 남겨 주시면 입력하신 연락처로 답변드리겠습니다.
          </p>
        </header>
        <ContactForm />
      </div>
    </main>
  );
}
