"use client";

// Show one real batch with its real buyer pre-orders and delivery status controls.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, PackageCheck, Scale, Users } from "lucide-react";
import { getBatchOrders, updateOrderStatus } from "@/lib/actions/order";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import BatchCard from "./batch-card";

const actionForStatus = {
  Pending: [
    { action: "confirm", label: "Confirm" },
    { action: "cancel", label: "Cancel" },
  ],
  Confirmed: [
    { action: "dispatch", label: "Dispatch" },
    { action: "cancel", label: "Cancel" },
  ],
  Dispatched: [{ action: "deliver", label: "Mark delivered" }],
};

const successMessages = {
  confirm: "Order confirmed.",
  dispatch: "Order marked as dispatched.",
  deliver: "Order marked as delivered.",
  cancel: "Order cancelled and stock released.",
};

function ActionButtons({ order, savingId, onAction }) {
  const actions = actionForStatus[order.orderStatus] || [];
  if (!actions.length) return <span className="text-xs text-[#879289]">—</span>;

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map(({ action, label }) => (
        <Button
          key={action}
          type="button"
          variant="outline"
          disabled={savingId === order._id}
          onClick={() => onAction(order, action)}
          className={`h-8 rounded-full px-3 text-xs ${
            action === "cancel"
              ? "border-[#F0D2CE] text-[#B84036] hover:bg-[#FCEDEB]"
              : "border-[#CFDDC8] text-[#245B3A] hover:bg-[#F2F8F0]"
          }`}
        >
          {savingId === order._id ? "..." : label}
        </Button>
      ))}
    </div>
  );
}

export default function BatchOrdersPage() {
  const { id } = useParams();
  const [batch, setBatch] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [cancellingOrder, setCancellingOrder] = useState(null);

  useEffect(() => {
    let active = true;
    getBatchOrders(id)
      .then((result) => {
        if (!active) return;
        setBatch(result.batch || null);
        setOrders(result.orders || []);
      })
      .catch((fetchError) => {
        if (active) setError(fetchError.message || "Could not load batch orders.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const applyOrderUpdate = (updatedOrder, action) => {
    setOrders((current) =>
      current.map((item) => (item._id === updatedOrder._id ? updatedOrder : item)),
    );
    if (action === "cancel") {
      setBatch((current) =>
        current
          ? {
              ...current,
              availableKg:
                (Number(current.availableKg) || 0) +
                (Number(updatedOrder.kg) || 0),
            }
          : current,
      );
    }
  };

  const runAction = async (order, action) => {
    setSavingId(order._id);
    try {
      const result = await updateOrderStatus(order._id, action);
      applyOrderUpdate(result.order, action);
      toast.success(successMessages[action] || "Order updated.");
      setCancellingOrder(null);
    } catch (actionError) {
      toast.error(actionError.message || "Could not update this order.");
    } finally {
      setSavingId("");
    }
  };

  const handleAction = (order, action) => {
    if (action === "cancel") {
      setCancellingOrder(order);
      return;
    }
    runAction(order, action);
  };

  const soldKg = batch
    ? Math.max(0, (Number(batch.totalKg) || 0) - (Number(batch.availableKg) || 0))
    : 0;
  const summaryCards = [
    { key: "orders", label: "Total orders", value: orders.length, icon: Users },
    { key: "sold", label: "Reserved / sold kg", value: soldKg, icon: PackageCheck, suffix: "kg" },
    { key: "left", label: "Kg left", value: batch?.availableKg ?? 0, icon: Scale, suffix: "kg" },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Batch orders"
        title={batch?.title || "Batch orders"}
        description="Buyer list, delivery details, quantities, and payment status for this batch."
        action={
          <Button
            type="button"
            variant="outline"
            render={<Link href="/dashboard/operator/my-batches" />}
            nativeButton={false}
            className="rounded-full"
          >
            <ArrowLeft size={16} /> Back to batches
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map(({ key, label, value, icon, suffix }, index) => (
          <BatchCard
            key={key}
            index={index}
            label={label}
            value={value}
            icon={icon}
            suffix={suffix}
            note={batch ? `Batch status: ${batch.status}` : "Summary for this batch"}
            isLoading={isLoading && !batch}
          />
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="border-b border-[#E9EDE7] p-5">
          <p className="font-semibold text-[#26332B]">
            Buyer orders{" "}
            <span className="ml-1 text-xs font-normal text-[#879289]">
              {isLoading ? "…" : `${orders.length} records`}
            </span>
          </p>
        </div>

        <div className="p-4 md:hidden">
          {isLoading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading batch orders">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="rounded-2xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="mt-2 h-3 w-40" />
                  <Skeleton className="mt-4 h-4 w-full" />
                  <div className="mt-4 flex gap-2">
                    <Skeleton className="h-8 w-20 rounded-full" />
                    <Skeleton className="h-8 w-20 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <p className="py-8 text-center text-sm text-red-600">{error}</p>
          ) : orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#879289]">
              No orders found for this batch.
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <article
                  key={order._id}
                  className="rounded-2xl border border-[#E7ECE4] bg-[#FAFBF9] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#354239]">
                        {order.name || order.buyerName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#68736A]">{order.phone}</p>
                    </div>
                    <OrderBadge status={order.orderStatus} />
                  </div>
                  <p className="mt-3 text-xs leading-5 text-[#59675D]">
                    {order.district}, {order.address}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-[#59675D]">{order.kg} kg</span>
                    <span className="font-semibold text-[#354239]">
                      BDT {Number(order.amount || 0).toLocaleString("en-BD")}
                    </span>
                    <PaymentBadge status={order.paymentStatus} />
                  </div>
                  <div className="mt-4">
                    <ActionButtons
                      order={order}
                      savingId={savingId}
                      onAction={handleAction}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="hidden md:block">
          <TableFrame>
            <thead>
              <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
                <th className="px-5 py-4">Buyer</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Delivery district / address</th>
                <th className="px-5 py-4">Kg</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Order status</th>
                <th className="px-5 py-4">Payment status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowsSkeleton columns={8} />
              ) : error ? (
                <EmptyTableState columns={8} message={error} />
              ) : orders.length === 0 ? (
                <EmptyTableState
                  columns={8}
                  message="No orders found for this batch."
                />
              ) : (
                orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-[#EEF1EC] last:border-0"
                  >
                    <td className="px-5 py-4 font-semibold text-[#354239]">
                      {order.name || order.buyerName}
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">{order.phone}</td>
                    <td className="px-5 py-4 text-[#59675D]">
                      {order.district}, {order.address}
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">{order.kg} kg</td>
                    <td className="px-5 py-4 font-semibold text-[#354239]">
                      BDT {Number(order.amount || 0).toLocaleString("en-BD")}
                    </td>
                    <td className="px-5 py-4">
                      <OrderBadge status={order.orderStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <PaymentBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <ActionButtons
                        order={order}
                        savingId={savingId}
                        onAction={handleAction}
                      />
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
          if (!isOpen && !savingId) setCancellingOrder(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this buyer pre-order?</DialogTitle>
            <DialogDescription>
              This will cancel {cancellingOrder?.name || cancellingOrder?.buyerName}&apos;s pre-order of {cancellingOrder?.kg} kg and return that quantity to the batch&apos;s available stock.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={Boolean(savingId)}
              onClick={() => setCancellingOrder(null)}
            >
              Keep order
            </Button>
            <Button
              type="button"
              disabled={Boolean(savingId)}
              className="rounded-full bg-[#B84036] text-white hover:bg-[#9C342C]"
              onClick={() => cancellingOrder && runAction(cancellingOrder, "cancel")}
            >
              {savingId ? "Cancelling..." : "Cancel order"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
