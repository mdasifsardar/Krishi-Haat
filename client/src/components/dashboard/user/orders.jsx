"use client";

// Show the signed-in buyer's real pre-orders with search, status filter, and cancel.
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Search, ShoppingBasket } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyTableState, PageHeading, TableFrame } from "../admin/shared";
import { TableRowsSkeleton } from "@/components/shared/loading-skeletons";
import { OrderBadge, PaymentBadge } from "../order-badges";
import { cancelMyOrder, getMyOrders } from "@/lib/actions/order";

const canCancelOrder = (order) =>
  ["Pending", "Confirmed"].includes(order.orderStatus) &&
  order.paymentStatus !== "Paid";

const canPayOrder = canCancelOrder;

function MobileOrderSkeletons() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading orders">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="rounded-2xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="w-full">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-2 h-3 w-28" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    getMyOrders()
      .then((result) => {
        if (active) setOrders(result.orders || []);
      })
      .catch((fetchError) => {
        if (active) setError(fetchError.message || "Could not load your orders.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = orders.filter((order) => {
    const matchesStatus = status === "All" || order.orderStatus === status;
    const matchesSearch = `${order.title || ""} ${order.farmName || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const confirmCancel = async () => {
    if (!cancellingOrder) return;
    setIsCancelling(true);
    try {
      const result = await cancelMyOrder(cancellingOrder._id);
      setOrders((current) =>
        current.map((item) =>
          item._id === cancellingOrder._id ? result.order : item,
        ),
      );
      toast.success("Pre-order cancelled and stock released.");
      setCancellingOrder(null);
    } catch (cancelError) {
      toast.error(cancelError.message || "Could not cancel this order.");
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Buyer orders"
        title="My orders"
        description="Track your harvest pre-orders, delivery progress, and payment status."
        action={
          <Button
            type="button"
            render={<Link href="/batches" />}
            nativeButton={false}
            className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
          >
            <ShoppingBasket size={16} /> Browse batches
          </Button>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="font-semibold text-[#26332B]">
            Orders{" "}
            <span className="ml-1 text-xs font-normal text-[#879289]">
              {isLoading ? "…" : `${filtered.length} shown`}
            </span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders"
                className="h-10 rounded-xl border-[#DCE4D8] pl-9 sm:w-52"
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger
                aria-label="Filter orders by status"
                className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm text-[#354239] sm:w-44"
              >
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Dispatched">Dispatched</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="p-4 md:hidden">
          {isLoading ? (
            <MobileOrderSkeletons />
          ) : error ? (
            <p className="py-8 text-center text-sm text-red-600">{error}</p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#879289]">
              {orders.length === 0
                ? "You have not placed any pre-orders yet. Browse harvest batches to reserve fresh produce."
                : "No orders match this search or status."}
            </p>
          ) : (
            <div className="space-y-3">
              {filtered.map((order) => (
                <article
                  key={order._id}
                  className="rounded-2xl border border-[#E7ECE4] bg-[#FAFBF9] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#354239]">{order.title}</p>
                      <p className="mt-1 text-xs text-[#879289]">{order.farmName}</p>
                    </div>
                    <OrderBadge status={order.orderStatus} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <p>
                      <span className="text-[#879289]">Kg:</span>{" "}
                      <span className="text-[#354239]">{order.kg}</span>
                    </p>
                    <p>
                      <span className="text-[#879289]">Amount:</span>{" "}
                      <span className="text-[#354239]">
                        BDT {Number(order.amount || 0).toLocaleString("en-BD")}
                      </span>
                    </p>
                    <p>
                      <span className="text-[#879289]">Harvest:</span>{" "}
                      <span className="text-[#354239]">
                        {order.harvestDate
                          ? new Date(order.harvestDate).toLocaleDateString()
                          : "—"}
                      </span>
                    </p>
                    <div>
                      <span className="mr-1 text-[#879289]">Payment:</span>
                      <PaymentBadge status={order.paymentStatus} />
                    </div>
                  </div>
                  {canPayOrder(order) || canCancelOrder(order) ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {canPayOrder(order) ? (
                        <Button
                          type="button"
                          render={
                            <Link href={`/dashboard/user/checkout/${order._id}`} />
                          }
                          nativeButton={false}
                          className="h-9 rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
                        >
                          Pay now
                        </Button>
                      ) : null}
                      {canCancelOrder(order) ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setCancellingOrder(order)}
                          className="h-9 rounded-full border-[#F0D2CE] text-[#B84036] hover:bg-[#FCEDEB]"
                        >
                          Cancel order
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="hidden md:block">
          <TableFrame>
            <thead>
              <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
                <th className="px-5 py-4">Batch</th>
                <th className="px-5 py-4">Farm</th>
                <th className="px-5 py-4">Kg</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Harvest date</th>
                <th className="px-5 py-4">Order status</th>
                <th className="px-5 py-4">Payment</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowsSkeleton columns={8} />
              ) : error ? (
                <EmptyTableState columns={8} message={error} />
              ) : filtered.length === 0 ? (
                <EmptyTableState
                  columns={8}
                  message={
                    orders.length === 0
                      ? "You have not placed any pre-orders yet. Browse harvest batches to get started."
                      : "No orders match this search or status."
                  }
                />
              ) : (
                filtered.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-[#EEF1EC] last:border-0"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]"
                          style={
                            order.image
                              ? { backgroundImage: `url('${order.image}')` }
                              : undefined
                          }
                        >
                          {order.image
                            ? null
                            : (order.title || "KH").slice(0, 2).toUpperCase()}
                        </span>
                        <p className="font-semibold text-[#354239]">{order.title}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">{order.farmName}</td>
                    <td className="px-5 py-4 text-[#59675D]">{order.kg} kg</td>
                    <td className="px-5 py-4 font-semibold text-[#354239]">
                      BDT {Number(order.amount || 0).toLocaleString("en-BD")}
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">
                      {order.harvestDate
                        ? new Date(order.harvestDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <OrderBadge status={order.orderStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <PaymentBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-5 py-4">
                      {canPayOrder(order) || canCancelOrder(order) ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {canPayOrder(order) ? (
                            <Button
                              type="button"
                              render={
                                <Link href={`/dashboard/user/checkout/${order._id}`} />
                              }
                              nativeButton={false}
                              className="h-9 rounded-full bg-[#245B3A] px-3 text-white hover:bg-[#19482d]"
                            >
                              Pay now
                            </Button>
                          ) : null}
                          {canCancelOrder(order) ? (
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setCancellingOrder(order)}
                              className="h-9 rounded-full border-[#F0D2CE] px-3 text-[#B84036] hover:bg-[#FCEDEB]"
                            >
                              Cancel
                            </Button>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-xs text-[#879289]">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </TableFrame>
        </div>
      </section>

      <Dialog
        open={Boolean(cancellingOrder)}
        onOpenChange={(isOpen) => {
          if (!isOpen && !isCancelling) setCancellingOrder(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this pre-order?</DialogTitle>
            <DialogDescription>
              This will cancel your pre-order for &ldquo;{cancellingOrder?.title}&rdquo; ({cancellingOrder?.kg} kg) and release the reserved stock back to the farm group.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={isCancelling}
              onClick={() => setCancellingOrder(null)}
            >
              Keep order
            </Button>
            <Button
              type="button"
              disabled={isCancelling}
              className="rounded-full bg-[#B84036] text-white hover:bg-[#9C342C]"
              onClick={confirmCancel}
            >
              {isCancelling ? "Cancelling..." : "Cancel pre-order"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
