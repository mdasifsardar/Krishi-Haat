import Link from "next/link";
import { ArrowLeft, Leaf, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Page not found | KrishiHaat",
  description: "The page you are looking for could not be found on KrishiHaat.",
};

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center bg-[#F7F9F5]">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#E2E8DF] bg-white px-6 py-12 text-center shadow-[0_24px_70px_rgba(36,91,58,0.07)] sm:px-12">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
            <Leaf size={26} strokeWidth={2.2} />
          </span>

          <p className="mt-6 text-6xl font-extrabold tracking-tight text-[#245B3A] sm:text-7xl">
            4<span className="text-[#4D8B57]">0</span>4
          </p>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-[#4D8B57]">
            Page not found
          </p>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
            This page could not be found.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#68736A]">
            The link may be broken, or the page may have been moved. Head back home or browse fresh harvest batches from verified farm groups.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              render={<Link href="/" />}
              nativeButton={false}
              className="h-11 w-full rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d] sm:w-auto"
            >
              <ArrowLeft size={16} /> Back to home
            </Button>
            <Button
              type="button"
              variant="outline"
              render={<Link href="/batches" />}
              nativeButton={false}
              className="h-11 w-full rounded-full border-[#CFDDC8] px-6 text-[#245B3A] hover:bg-[#F2F8F0] sm:w-auto"
            >
              <Sprout size={16} /> Browse harvest batches
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
