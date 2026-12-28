"use client";

// Browse open harvest batches from the public API with search, filter, sort, and paging.
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Search, Sprout } from "lucide-react";
import { getPublicBatches } from "@/lib/actions/batch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import HarvestCard from "./harvest-card";
import { HarvestGridSkeleton } from "@/components/shared/loading-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

const categories = ["All", "Vegetable", "Fruit", "Grain", "Dairy", "Other"];

export default function BatchListing() {
  const [filters, setFilters] = useState({
    search: "",
    category: "All",
    district: "",
    sort: "newest",
  });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ batches: [], total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const updateFilter = (key, value) => {
    setIsLoading(true);
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const goToPage = (nextPage) => {
    setIsLoading(true);
    setPage(nextPage);
  };

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      getPublicBatches({
        search: filters.search.trim(),
        category: filters.category === "All" ? "" : filters.category,
        district: filters.district.trim(),
        sort: filters.sort === "newest" ? "" : filters.sort,
        page,
        limit: 9,
      })
        .then((result) => {
          if (!active) return;
          setData({
            batches: result.batches || [],
            total: result.total || 0,
            totalPages: result.totalPages || 1,
          });
          setError("");
        })
        .catch((fetchError) => {
          if (!active) return;
          setError(fetchError.message || "Could not load harvest batches.");
          toast.error(fetchError.message || "Could not load harvest batches.");
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, page]);

  const contentKey = isLoading && data.batches.length === 0
    ? "loading"
    : data.batches.length === 0
      ? "empty"
      : "grid";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#4D8B57]">Farm to home</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#26332B] sm:text-4xl">
            Harvest batches
          </h1>
          <p className="mt-2 text-sm text-[#68736A]">
            Pre-order fresh produce directly from verified farm groups.
          </p>
        </div>
        {isLoading && data.batches.length === 0 ? (
          <Skeleton className="h-5 w-28" />
        ) : (
          <p className="text-sm font-medium text-[#68736A]">
            {data.total} {data.total === 1 ? "batch" : "batches"} open
          </p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#E2E8DF] bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center"
      >
        <div className="relative flex-1 sm:min-w-56">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]" />
          <Input
            value={filters.search}
            onChange={(event) => updateFilter("search", event.target.value)}
            placeholder="Search crops or batches"
            aria-label="Search harvest batches"
            className="h-10 rounded-xl border-[#DCE4D8] pl-9"
          />
        </div>
        <Input
          value={filters.district}
          onChange={(event) => updateFilter("district", event.target.value)}
          placeholder="District"
          aria-label="Filter by district"
          className="h-10 rounded-xl border-[#DCE4D8] sm:w-44"
        />
        <Select value={filters.category} onValueChange={(value) => updateFilter("category", value)}>
          <SelectTrigger aria-label="Filter by category" className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm sm:w-44">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>{category === "All" ? "All categories" : category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.sort} onValueChange={(value) => updateFilter("sort", value)}>
          <SelectTrigger aria-label="Sort batches" className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm sm:w-48">
            <SelectValue placeholder="Newest first" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="price-asc">Price: low to high</SelectItem>
            <SelectItem value="price-desc">Price: high to low</SelectItem>
            <SelectItem value="harvest-asc">Harvest date: soonest</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {error ? (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={contentKey}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: isLoading && contentKey === "grid" ? 0.55 : 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.16 } }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {contentKey === "loading" ? (
            <HarvestGridSkeleton count={6} />
          ) : contentKey === "empty" ? (
            <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCE4D8] bg-white px-6 py-16 text-center">
              <motion.span
                initial={{ scale: 0.85 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="grid size-12 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]"
              >
                <Sprout size={22} />
              </motion.span>
              <p className="mt-4 text-base font-semibold text-[#26332B]">No open harvest batches found</p>
              <p className="mt-1 text-sm text-[#879289]">Try a different search, or check back when farm groups post new harvests.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.batches.map((batch) => (
                <HarvestCard key={batch._id} batch={batch} />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {data.totalPages > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1 || isLoading}
            onClick={() => goToPage(Math.max(1, page - 1))}
            className="rounded-full"
          >
            Previous
          </Button>
          <span className="text-sm text-[#68736A]">Page {page} of {data.totalPages}</span>
          <Button
            type="button"
            variant="outline"
            disabled={page >= data.totalPages || isLoading}
            onClick={() => goToPage(Math.min(data.totalPages, page + 1))}
            className="rounded-full"
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
