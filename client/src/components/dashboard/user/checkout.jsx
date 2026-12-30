"use client";

// Review one buyer pre-order and proceed to Stripe Checkout for payment.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  PackageCheck,
  Phone,
  Scale,
  ShieldCheck,
  ShoppingBasket,
  Truck,
  UserRound,
} from "lucide-react";
import { getMyOrders } from "@/lib/actions/order";
import { createCheckoutSession } from "@/lib/actions/payment";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/motion/primitives";
import { formatTaka, PageHeading } from "../admin/shared";
import { OrderBadge, PaymentBadge } from "../order-badges";

const isPayableOrder = (order) =>
  order &&
  order.paymentStatus !== "Paid" &&
  ["Pending", "Confirmed"].includes(order.orderStatus);

function CheckoutSkeleton() {
  return (
    <div
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
        <div className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-4 h-4 w-2/3" />
          <Skeleton className="mt-3 h-4 w-1/2" />
          <Skeleton className="mt-3 h-4 w-3/4" />
        </div>
      </div>
      <div className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-5 h-4 w-full" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-5 h-6 w-2/3" />
        <Skeleton className="mt-6 h-16 w-full rounded-xl" />
        <Skeleton className="mt-6 h-11 w-full rounded-full" />
      </div>
    </div>
  );
}

function BackToOrdersButton({ label = "Back to My Orders" }) {
  return (
    <Button
      type="button"
      variant="outline"
      render={<Link href="/dashboard/user/orders" />}
      nativeButton={false}
      className="rounded-full border-[#DCE4D8] bg-white text-[#354239] hover:bg-[#F2F6EF]"
    >
      <ArrowLeft size={16} /> {label}
    </Button>
  );
}

export default function UserCheckoutPage() {
  const params = useParams();
  const orderId = params?.orderId ? String(params.orderId) : null;

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getMyOrders()
      .then((result) => {
        if (!active) return;
        setOrders(result.orders || []);
        setError("");
      })
      .catch((fetchError) => {
        if (!active) return;
        setError(fetchError.message || "Could not load this order.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const order = orderId
    ? orders.find((item) => String(item._id) === String(orderId)) || null
    : null;

  const handlePay = async () => {
    if (!order || !isPayableOrder(order) || isPaying) return;
    setIsPaying(true);
    try {
      const result = await createCheckoutSession(order._id);
      if (result?.url) {
        window.location.assign(result.url);
        return;
      }
      toast.info("Stripe checkout is not connected yet. Payment setup is coming next.");
      setIsPaying(false);
    } catch (payError) {
      toast.error(payError.message || "Could not start Stripe checkout.");
      setIsPaying(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5">
        <BackToOrdersButton />
      </div>

      <PageHeading
        eyebrow="Buyer checkout"
        title="Checkout"
        description="Review your harvest pre-order and complete your payment securely with Stripe."
      />

      {isLoading ? (
        <CheckoutSkeleton />
      ) : error ? (
        <section className="rounded-2xl border border-[#E2E8DF] bg-white px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#FCEDEB] text-[#B84036]">
            <PackageCheck size={26} />
          </span>
          <h3 className="mt-5 text-lg font-semibold text-[#26332B]">
            Could not load checkout
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#68736A]">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={retryLoad}
              className="rounded-full border-[#DCE4D8]"
            >
              Try again
            </Button>
            <Button
              type="button"
              render={<Link href="/dashboard/user/orders" />}
              nativeButton={false}
              className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
            >
              Go to My Orders
            </Button>
          </div>
        </section>
      ) : !orderId ? (
        <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
          <div className="border-b border-[#E9EDE7] p-5 sm:p-6">
            <h3 className="text-lg font-semibold text-[#26332B]">
              Select an unpaid order to pay
            </h3>
            <p className="mt-1 text-sm text-[#68736A]">
              Choose one of your open pre-orders below to review its total and pay with Stripe.
            </p>
          </div>
          {orders.filter(isPayableOrder).length === 0 ? (
            <div className="px-6 py-14 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
                <CheckCircle2 size={26} />
              </span>
              <p className="mt-4 font-semibold text-[#26332B]">
                No unpaid orders waiting for payment
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-[#68736A]">
                You have no open unpaid pre-orders right now. Place a new pre-order from any open harvest batch.
              </p>
              <Button
                type="button"
                render={<Link href="/batches" />}
                nativeButton={false}
                className="mt-6 rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
              >
                <ShoppingBasket size={16} /> Browse batches
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEF1EC]">
              {orders.filter(isPayableOrder).map((item) => (
                <li
                  key={item._id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]"
                      style={
                        item.image
                          ? { backgroundImage: `url('${item.image}')` }
                          : undefined
                      }
                    >
                      {item.image ? null : (item.title || "KH").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-semibold text-[#354239]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#879289]">
                        {item.farmName} · {item.kg} kg · {formatTaka(item.amount)}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    render={<Link href={`/dashboard/user/checkout/${item._id}`} />}
                    nativeButton={false}
                    className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
                  >
                    Review & pay
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : !order ? (
        <section className="rounded-2xl border border-[#E2E8DF] bg-white px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
            <PackageCheck size={26} />
          </span>
          <h3 className="mt-5 text-lg font-semibold text-[#26332B]">Order not found</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#68736A]">
            We could not find this pre-order in your buyer account. It may have been removed or belongs to another account.
          </p>
          <div className="mt-6 flex justify-center">
            <Button
              type="button"
              render={<Link href="/dashboard/user/orders" />}
              nativeButton={false}
              className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
            >
              Back to My Orders
            </Button>
          </div>
        </section>
      ) : (
        <FadeIn y={10} duration={0.4}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
            <div className="space-y-6">
              <section className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-[#26332B]">Order summary</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderBadge status={order.orderStatus} />
                    <PaymentBadge status={order.paymentStatus} />
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-4 rounded-2xl border border-[#E9EDE7] bg-[#FAFBF9] p-4">
                  <span
                    aria-hidden="true"
                    className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[#E6EFE2] bg-cover bg-center text-sm font-bold text-[#245B3A]"
                    style={
                      order.image
                        ? { backgroundImage: `url('${order.image}')` }
                        : undefined
                    }
                  >
                    {order.image ? null : (order.title || "KH").slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#26332B]">{order.title}</p>
                    <p className="mt-1 text-xs text-[#68736A]">{order.farmName}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#879289]">
                      {order.cropName ? <span>Crop: {order.cropName}</span> : null}
                      {order.harvestDate ? (
                        <span>
                          Harvest: {new Date(order.harvestDate).toLocaleDateString()}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#E9EDE7] p-3">
                    <p className="flex items-center gap-1.5 text-xs text-[#879289]">
                      <Scale size={13} /> Quantity
                    </p>
                    <p className="mt-1 font-semibold text-[#354239]">{order.kg} kg</p>
                  </div>
                  <div className="rounded-xl border border-[#E9EDE7] p-3">
                    <p className="text-xs text-[#879289]">Price per kg</p>
                    <p className="mt-1 font-semibold text-[#354239]">
                      {formatTaka(order.pricePerKg || 0)}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-[#E9EDE7] p-3 sm:col-span-1">
                    <p className="text-xs text-[#879289]">Order reference</p>
                    <p className="mt-1 truncate font-mono text-xs font-semibold text-[#354239]">
                      #{String(order._id).slice(-8).toUpperCase()}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Truck size={18} className="text-[#4D8B57]" />
                  <h3 className="font-semibold text-[#26332B]">Delivery details</h3>
                </div>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <UserRound size={16} className="mt-0.5 shrink-0 text-[#879289]" />
                    <div>
                      <dt className="text-xs text-[#879289]">Recipient</dt>
                      <dd className="mt-0.5 font-medium text-[#354239]">
                        {order.buyerName || order.name || "—"}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone size={16} className="mt-0.5 shrink-0 text-[#879289]" />
                    <div>
                      <dt className="text-xs text-[#879289]">Phone</dt>
                      <dd className="mt-0.5 font-medium text-[#354239]">
                        {order.phone || "—"}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-[#879289]" />
                    <div>
                      <dt className="text-xs text-[#879289]">District</dt>
                      <dd className="mt-0.5 font-medium text-[#354239]">
                        {order.district || "—"}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 sm:col-span-2">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-[#879289]" />
                    <div>
                      <dt className="text-xs text-[#879289]">Delivery address</dt>
                      <dd className="mt-0.5 font-medium text-[#354239]">
                        {order.address || "—"}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>
            </div>

            <aside className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6 lg:sticky lg:top-24">
              <h3 className="font-semibold text-[#26332B]">Payment summary</h3>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between text-[#68736A]">
                  <span>Subtotal ({order.kg} kg)</span>
                  <span className="font-medium text-[#354239]">
                    {formatTaka(
                      order.subtotal ?? Number(order.kg || 0) * Number(order.pricePerKg || 0),
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#68736A]">
                  <span>Delivery charge</span>
                  <span className="font-medium text-[#354239]">
                    {formatTaka(order.deliveryCharge || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#E9EDE7] pt-4 text-base font-semibold text-[#26332B]">
                  <span>Total to pay</span>
                  <span className="text-lg font-bold text-[#245B3A]">
                    {formatTaka(order.amount)}
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-[#4D8B57]/40 bg-[#F4F9F1] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-lg bg-white text-[#245B3A] shadow-sm">
                      <CreditCard size={19} />
                    </span>
                    <div>
                      <p className="font-semibold text-[#26332B]">Stripe</p>
                      <p className="text-xs text-[#68736A]">Pay by card in BDT</p>
                    </div>
                  </div>
                  <span className="size-2.5 rounded-full bg-[#4D8B57]" aria-label="Selected" />
                </div>
              </div>

              {order.paymentStatus === "Paid" ? (
                <div className="mt-6 rounded-xl bg-[#EAF4E8] p-4 text-center">
                  <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#397246]">
                    <CheckCircle2 size={16} /> Payment completed
                  </p>
                  <p className="mt-1 text-xs text-[#4D7A57]">
                    This pre-order is already paid.
                  </p>
                  <Button
                    type="button"
                    render={<Link href="/dashboard/user/payments" />}
                    nativeButton={false}
                    className="mt-4 rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
                  >
                    View payment history
                  </Button>
                </div>
              ) : order.orderStatus === "Cancelled" ? (
                <div className="mt-6 rounded-xl bg-[#FCEDEB] p-4 text-center">
                  <p className="text-sm font-semibold text-[#B84036]">Order cancelled</p>
                  <p className="mt-1 text-xs text-[#A65A52]">
                    Cancelled pre-orders cannot be paid.
                  </p>
                  <Button
                    type="button"
                    render={<Link href="/dashboard/user/orders" />}
                    nativeButton={false}
                    variant="outline"
                    className="mt-4 rounded-full border-[#E7BDB7] bg-white text-[#B84036]"
                  >
                    Back to My Orders
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    type="button"
                    disabled={isPaying || !isPayableOrder(order)}
                    onClick={handlePay}
                    className="mt-6 h-11 w-full rounded-full bg-[#245B3A] text-sm font-semibold text-white hover:bg-[#19482d]"
                  >
                    <Lock size={15} />
                    {isPaying ? "Redirecting to Stripe..." : "Pay with Stripe"}
                  </Button>
                  <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#68736A]">
                    <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#4D8B57]" />
                    You will be redirected to Stripe&apos;s secure checkout. Your reserved stock stays held for this order.
                  </p>
                </>
              )}
            </aside>
          </div>
        </FadeIn>
      )}
    </div>
  );
}
