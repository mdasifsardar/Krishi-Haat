// Shared status pills for buyer orders and operator batch orders.
export function OrderBadge({ status }) {
  const styles = {
    Pending: "bg-[#FFF5DE] text-[#956A25]",
    Confirmed: "bg-[#EAF2FB] text-[#3568A6]",
    Dispatched: "bg-[#EEF0FC] text-[#5552B8]",
    Delivered: "bg-[#EAF4E8] text-[#397246]",
    Cancelled: "bg-[#FCEDEB] text-[#B84036]",
    Failed: "bg-[#F3F4F6] text-[#6B7280]",
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-[#F1F2F0] text-[#737D75]"}`}>
      {status || "Pending"}
    </span>
  );
}

export function PaymentBadge({ status }) {
  const styles = {
    Paid: "bg-[#EAF4E8] text-[#397246]",
    Unpaid: "bg-[#FFF5DE] text-[#956A25]",
    "Refund Pending": "bg-[#FCEDEB] text-[#B84036]",
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-[#F1F2F0] text-[#737D75]"}`}>
      {status || "Unpaid"}
    </span>
  );
}
