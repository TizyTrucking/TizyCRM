import { APP_NAME, COMPANY_NAME, APP_STAGE } from "@/lib/config/company";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-8 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="rounded-xl bg-[#0B1F3A] px-6 py-3 text-lg font-semibold tracking-wide text-white">
        {COMPANY_NAME}
      </div>
      <h1 className="text-2xl font-semibold">{APP_NAME}</h1>
      <p className="max-w-md text-center text-slate-600 dark:text-slate-300">
        Stage {APP_STAGE}: project setup is working. No login or data exists yet.
      </p>
      <a className="text-blue-600 underline dark:text-blue-400" href="/api/health">
        Check system health
      </a>
    </main>
  );
}
