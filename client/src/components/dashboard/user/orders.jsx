"use client";

// User orders UI only. Data and actions will be connected later.
import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyTableState, PageHeading, StatusBadge, TableFrame } from "../admin/shared";

const orders = [
  { id: "o1", image: "", title: "Fresh Tomato Harvest", farmName: "Green Valley Group", kg: 10, amount: 450, harvestDate: "2026-12-14", orderStatus: "Confirmed", paymentStatus: "Paid" },
  { id: "o2", image: "", title: "Winter Potato Batch", farmName: "Riverbank Farmers", kg: 25, amount: 860, harvestDate: "2026-12-10", orderStatus: "Dispatched", paymentStatus: "Paid" },
  { id: "o3", image: "", title: "Organic Rice Batch", farmName: "Sunrise Cooperative", kg: 20, amount: 1200, harvestDate: "2026-11-30", orderStatus: "Delivered", paymentStatus: "Paid" },
  { id: "o4", image: "", title: "Monsoon Onion Batch", farmName: "Delta Growers", kg: 8, amount: 320, harvestDate: "2026-11-20", orderStatus: "Cancelled", paymentStatus: "Refund Pending" },
  { id: "o5", image: "", title: "Fresh Cabbage Batch", farmName: "North Field Group", kg: 12, amount: 420, harvestDate: "2026-11-18", orderStatus: "Failed", paymentStatus: "Unpaid" },
];

function PaymentBadge({ status }) {
  const styles = {
    Paid: "bg-[#EAF4E8] text-[#397246]",
    Unpaid: "bg-[#FFF5DE] text-[#956A25]",
    "Refund Pending": "bg-[#FCEDEB] text-[#B84036]",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-[#F1F2F0] text-[#737D75]"}`}>{status}</span>;
}

function OrderBadge({ status }) {
  const styles = {
    Confirmed: "bg-[#EAF2FB] text-[#3568A6]",
    Dispatched: "bg-[#FFF5DE] text-[#956A25]",
    Delivered: "bg-[#EAF4E8] text-[#397246]",
    Cancelled: "bg-[#FCEDEB] text-[#B84036]",
    Failed: "bg-[#F3F4F6] text-[#6B7280]",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-[#F1F2F0] text-[#737D75]"}`}>{status}</span>;
}

export default function UserOrdersPage() {
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const filtered = orders.filter((order) => {
    const matchesStatus = status === "All" || order.orderStatus === status;
    const matchesSearch = `${order.title} ${order.farmName}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Buyer orders"
        title="My orders"
        description="Track your harvest purchases, delivery progress, and payment status."
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="font-semibold text-[#26332B]">Orders <span className="ml-1 text-xs font-normal text-[#879289]">{filtered.length} shown</span></p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders" className="h-10 rounded-xl border-[#DCE4D8] pl-9 sm:w-52" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="Filter orders by status" className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm text-[#354239] sm:w-44">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Dispatched">Dispatched</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
                <SelectItem value="Failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-3 p-4 md:hidden">
          {filtered.length === 0 ? <p className="py-8 text-center text-sm text-[#879289]">No orders match this status.</p> : filtered.map((order) => (
            <article key={order.id} className="rounded-2xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#354239]">{order.title}</p>
                  <p className="mt-1 text-xs text-[#879289]">{order.farmName}</p>
                </div>
                <OrderBadge status={order.orderStatus} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <p><span className="text-[#879289]">Kg:</span> <span className="text-[#354239]">{order.kg}</span></p>
                <p><span className="text-[#879289]">Amount:</span> <span className="text-[#354239]">BDT {order.amount}</span></p>
                <p><span className="text-[#879289]">Harvest:</span> <span className="text-[#354239]">{new Date(order.harvestDate).toLocaleDateString()}</span></p>
                <p><span className="text-[#879289]">Payment:</span> <PaymentBadge status={order.paymentStatus} /></p>
              </div>
            </article>
          ))}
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
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyTableState columns={7} message="No orders match this status." />
              ) : filtered.map((order) => (
                <tr key={order.id} className="border-b border-[#EEF1EC] last:border-0">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]" style={order.image ? { backgroundImage: `url('${order.image}')` } : undefined}>
                        {order.image ? null : order.title.slice(0, 2).toUpperCase()}
                      </span>
                      <p className="font-semibold text-[#354239]">{order.title}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">{order.farmName}</td>
                  <td className="px-5 py-4 text-[#59675D]">{order.kg} kg</td>
                  <td className="px-5 py-4 font-semibold text-[#354239]">BDT {order.amount}</td>
                  <td className="px-5 py-4 text-[#59675D]">{new Date(order.harvestDate).toLocaleDateString()}</td>
                  <td className="px-5 py-4"><OrderBadge status={order.orderStatus} /></td>
                  <td className="px-5 py-4"><PaymentBadge status={order.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </TableFrame>
        </div>
      </section>
    </div>
  );
}
