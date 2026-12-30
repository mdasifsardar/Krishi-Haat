import Link from "next/link";
import { CircleAlert, CreditCard, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Payment Failed | KrishiHaat",
  description: "Your Stripe payment could not be completed.",
};

export default function PaymentFailPage() {
  return (
    <main className="flex flex-1 items-center bg-[#F7F9F5] py-12 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#E2E8DF] bg-white p-6 text-center shadow-sm sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#FCEDEB] text-[#B84036]">
            <CircleAlert size={32} />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#B84036]">
            Stripe payment failed
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
            Payment could not be completed
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#68736A]">
            Your payment was not confirmed by Stripe. If money was deducted, it is
            usually returned by your bank automatically. You can retry the payment
            from My Orders or check your payment history.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              render={<Link href="/dashboard/user/orders" />}
              nativeButton={false}
              className="h-11 rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]"
            >
              <ShoppingBasket size={16} /> Retry from My Orders
            </Button>
            <Button
              type="button"
              variant="outline"
              render={<Link href="/dashboard/user/payments" />}
              nativeButton={false}
              className="h-11 rounded-full border-[#DCE4D8] px-6 text-[#354239]"
            >
              <CreditCard size={16} /> Payment history
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
