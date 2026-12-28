import { FadeIn } from "@/components/motion/primitives";

// Share common headings, table structure, empty states, and status styles across admin pages.
export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <FadeIn y={12} duration={0.4} className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#4D8B57]">
          {eyebrow}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-[#26332B] sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#68736A]">
          {description}
        </p>
      </div>
      {action}
    </FadeIn>
  );
}

// Keep wide data tables scrollable on narrow screens instead of shrinking columns.
export function TableFrame({ children }) {
  return (
    <FadeIn y={0} duration={0.4} className="overflow-x-auto rounded-2xl border border-[#E2E8DF] bg-white">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        {children}
      </table>
    </FadeIn>
  );
}

// Explain empty table states while real data sources are being connected.
export function EmptyTableState({ columns, message }) {
  return (
    <tr>
      <td colSpan={columns} className="px-5 py-12 text-center text-sm text-[#879289]">
        {message}
      </td>
    </tr>
  );
}

// Give order and payment statuses a consistent visual treatment.
export function StatusBadge({ status }) {
  const normalizedStatus = String(status || "").toLowerCase();
  const styles =
    ["paid", "success", "succeeded", "completed", "active", "open", "delivered"].includes(normalizedStatus)
      ? "bg-[#EAF4E8] text-[#397246]"
      : ["pending", "processing", "dispatched"].includes(normalizedStatus)
        ? "bg-[#FFF5DE] text-[#956A25]"
        : "bg-[#FCEDEB] text-[#B84036]";

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
      {status}
    </span>
  );
}

// Format revenue values in Bangladeshi taka.
export function formatTaka(amount) {
  return `BDT ${Number(amount).toLocaleString("en-BD")}`;
}
