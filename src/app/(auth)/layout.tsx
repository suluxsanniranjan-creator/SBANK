import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-[480px] lg:flex-none lg:px-16">
        <Link href="/" className="mb-10 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">SBank</span>
        </Link>
        {children}
      </div>
      <div className="relative hidden flex-1 items-center justify-center overflow-hidden bg-[#0b1d1a] lg:flex">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(43,171,152,0.35), transparent 40%), radial-gradient(circle at 80% 60%, rgba(45,95,138,0.35), transparent 45%)",
          }}
        />
        <div className="relative max-w-md px-10 text-center">
          <p className="text-2xl font-semibold leading-snug text-white">
            &ldquo;Your medical knowledge. One bank.&rdquo;
          </p>
          <p className="mt-4 text-sm text-white/60">
            Build your own question bank, organise your notes, and revise
            against the UK MLA content map — all in one place.
          </p>
        </div>
      </div>
    </div>
  );
}
