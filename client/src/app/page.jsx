"use client";

// Public KrishiHaat home page with live featured harvest batches.
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  HandCoins,
  Leaf,
  ShieldCheck,
  Sprout,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { getPublicBatches } from "@/lib/actions/batch";
import { Button } from "@/components/ui/button";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/primitives";
import HarvestCard from "@/components/marketplace/harvest-card";
import { HarvestGridSkeleton } from "@/components/shared/loading-skeletons";

const highlights = [
  { title: "Verified farm groups", description: "Every operator is reviewed by an administrator before posting harvests.", icon: ShieldCheck },
  { title: "Fresh seasonal produce", description: "Pre-order directly from real harvest batches with transparent kg and pricing.", icon: Sprout },
  { title: "Farm-to-home delivery", description: "Know the district, harvest date, and delivery charge before you order.", icon: Truck },
];

const steps = [
  {
    number: "01",
    title: "Browse open harvests",
    description:
      "Search by crop or district, compare price per kg, harvest date, minimum order, and available stock.",
    icon: CalendarDays,
  },
  {
    number: "02",
    title: "Reserve your share",
    description:
      "Place a pre-order with your delivery details. Stock is reserved instantly so your quantity stays safe.",
    icon: Sprout,
  },
  {
    number: "03",
    title: "Pay and track delivery",
    description:
      "Complete a secure Stripe payment and follow your order from confirmation to dispatch and delivery.",
    icon: BadgeCheck,
  },
];

const benefits = [
  {
    title: "Transparent pricing",
    description:
      "See the exact price per kg and delivery charge before confirming your pre-order.",
    icon: Wallet,
  },
  {
    title: "Fair income for farms",
    description:
      "Buyers reserve directly from verified farm groups, reducing middle steps and wasted produce.",
    icon: HandCoins,
  },
  {
    title: "Reliable pre-order stock",
    description:
      "Every order reserves its kilograms atomically, so two buyers can never oversell the same harvest.",
    icon: ShieldCheck,
  },
  {
    title: "Simple order tracking",
    description:
      "Buyers and operators follow each pre-order from pending to confirmed, dispatched, and delivered.",
    icon: Truck,
  },
];

export default function Home() {
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicBatches({ limit: 3 })
      .then((result) => {
        if (active) setBatches(result.batches || []);
      })
      .catch((error) => toast.error(error.message))
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex-1">
      <section className="border-b border-[#E2E8DF] bg-[#F7F9F5]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
          <StaggerGroup>
            <StaggerItem className="w-fit">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4E8] px-3 py-1 text-xs font-semibold text-[#397246]">
                <Leaf size={14} /> Farm to home harvest pre-orders
              </span>
            </StaggerItem>
            <StaggerItem>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#26332B] sm:text-5xl">
                Fresh harvests, straight from the farm.
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#59675D]">
                KrishiHaat connects buyers with verified farm groups. Browse open harvest batches, check the price per kilogram, and pre-order seasonal produce before it reaches your door.
              </p>
            </StaggerItem>
            <StaggerItem className="mt-7 flex flex-wrap gap-3">
              <Button type="button" render={<Link href="/batches" />} nativeButton={false} className="h-11 rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]">
                Browse harvest batches <ArrowRight size={16} />
              </Button>
              <Button type="button" variant="outline" render={<Link href="/register" />} nativeButton={false} className="h-11 rounded-full border-[#CFDDC8] px-6">
                Create an account
              </Button>
            </StaggerItem>
          </StaggerGroup>

          <StaggerGroup className="grid gap-3 sm:grid-cols-2" delay={0.15} stagger={0.1}>
            {highlights.map(({ title, description, icon: Icon }) => (
              <StaggerItem
                key={title}
                className="rounded-2xl border border-[#E2E8DF] bg-white p-5"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-[#EDF3E8] text-[#245B3A]"><Icon size={19} /></span>
                <h2 className="mt-4 text-sm font-semibold text-[#26332B]">{title}</h2>
                <p className="mt-1.5 text-xs leading-6 text-[#68736A]">{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <FadeIn inView className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4D8B57]">Open now</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              Featured harvest batches
            </h2>
            <p className="mt-1 text-sm text-[#68736A]">Live listings from verified operators.</p>
          </div>
          <Link href="/batches" className="inline-flex items-center gap-1 text-sm font-semibold text-[#245B3A] hover:underline">
            View all batches <ArrowRight size={15} />
          </Link>
        </FadeIn>

        {isLoading ? (
          <HarvestGridSkeleton count={3} />
        ) : batches.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#DCE4D8] bg-white px-6 py-12 text-center">
            <p className="text-base font-semibold text-[#26332B]">No open harvest batches yet</p>
            <p className="mt-1 text-sm text-[#879289]">Check back soon as farm groups publish new harvests.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => (
              <HarvestCard key={batch._id} batch={batch} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-[#E2E8DF] bg-[#F7F9F5]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <FadeIn inView className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4D8B57]">
              How KrishiHaat works
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              From harvest listing to your doorstep in three steps
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#68736A]">
              A simple pre-order process built for buyers, farm groups, and seasonal
              produce across Bangladesh.
            </p>
          </FadeIn>

          <StaggerGroup className="mt-10 grid gap-5 md:grid-cols-3" delay={0.1}>
            {steps.map(({ number, title, description, icon: Icon }) => (
              <StaggerItem
                key={number}
                className="relative rounded-2xl border border-[#E2E8DF] bg-white p-6 shadow-[0_4px_20px_rgba(36,91,58,0.035)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
                    <Icon size={22} />
                  </span>
                  <span className="text-3xl font-extrabold tracking-tight text-[#DCE8D8]">
                    {number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#26332B]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#68736A]">{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <FadeIn inView>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4D8B57]">
              Why KrishiHaat
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              Built for trustworthy harvest pre-orders
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#68736A]">
              KrishiHaat keeps every listing tied to a real, admin-verified farm
              group. Buyers get clear quantities and pricing, while operators get
              organised orders and delivery controls in one dashboard.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                type="button"
                render={<Link href="/batches" />}
                nativeButton={false}
                className="h-11 rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]"
              >
                Explore harvests <ArrowRight size={16} />
              </Button>
              <Button
                type="button"
                variant="outline"
                render={<Link href="/register" />}
                nativeButton={false}
                className="h-11 rounded-full border-[#CFDDC8] px-6"
              >
                Join as a farmer group
              </Button>
            </div>
          </FadeIn>

          <StaggerGroup className="grid gap-4 sm:grid-cols-2" delay={0.1}>
            {benefits.map(({ title, description, icon: Icon }) => (
              <StaggerItem
                key={title}
                className="rounded-2xl border border-[#E2E8DF] bg-white p-5"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-[#EDF3E8] text-[#245B3A]">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#26332B]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[#68736A]">{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <FadeIn
          inView
          className="overflow-hidden rounded-3xl border border-[#CFDDC8] bg-[#245B3A] p-8 text-center text-white sm:p-12"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B9D9B4]">
            Fresh harvests are waiting
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
            Reserve seasonal produce directly from verified Bangladeshi farm groups.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#D8E7D5]">
            Browse today&apos;s open harvest batches and place your pre-order in
            minutes.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              render={<Link href="/batches" />}
              nativeButton={false}
              className="h-11 rounded-full bg-white px-6 text-[#245B3A] hover:bg-[#EDF3E8]"
            >
              Browse harvest batches <ArrowRight size={16} />
            </Button>
            <Button
              type="button"
              variant="outline"
              render={<Link href="/about" />}
              nativeButton={false}
              className="h-11 rounded-full border-white/40 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white"
            >
              Learn about KrishiHaat
            </Button>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
