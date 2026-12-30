import Link from "next/link";
import { ArrowLeft, CreditCard, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Payment Cancelled | KrishiHaat",
  description: "Your Stripe checkout was cancelled before payment completed.",
};

export default function PaymentCancelPage() {
  return (
    <main className="flex flex-1 items-center bg-[#F7F9F5] py-12 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#E2E8DF] bg-white p-6 text-center shadow-sm sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#FFF5DE] text-[#956A25]">
            <CreditCard size={32} />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#956A25]">
            Stripe checkout cancelled
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
            Payment was cancelled
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#68736A]">
            No money was charged. Your pre-order is still saved and unpaid, so you
            can go back to My Orders and try the payment again whenever you are ready.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              render={<Link href="/dashboard/user/orders" />}
              nativeButton={false}
              className="h-11 rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]"
            >
              <ShoppingBasket size={16} /> Back to My Orders
            </Button>
            <Button
              type="button"
              variant="outline"
              render={<Link href="/dashboard/user/payments" />}
              nativeButton={false}
              className="h-11 rounded-full border-[#DCE4D8] px-6 text-[#354239]"
            >
              View payment history
            </Button>
          </div>

          <Link
            href="/batches"
            className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-[#4D8B57] hover:underline"
          >
            <ArrowLeft size={14} /> Continue browsing harvest batches
          </Link>
        </div>
      </div>
    </main>
  );
}
