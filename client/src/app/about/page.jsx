import Link from "next/link";
import { ArrowRight, Leaf, PackageCheck, ShieldCheck, Sprout, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/primitives";

export const metadata = {
  title: "About KrishiHaat",
  description:
    "KrishiHaat connects buyers with verified farm groups across Bangladesh through transparent harvest pre-orders.",
};

const steps = [
  {
    title: "Verified farm groups",
    description:
      "Farmer operators register on KrishiHaat and are reviewed by an admin before posting harvest batches.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent harvest batches",
    description:
      "Every batch lists its district, harvest date, price per kilogram, minimum order, and available stock.",
    icon: Sprout,
  },
  {
    title: "Direct buyer pre-orders",
    description:
      "Buyers reserve seasonal produce in advance with clear quantity and delivery details, then track each order.",
    icon: PackageCheck,
  },
];

const roles = [
  {
    title: "For buyers",
    description:
      "Browse open harvest batches, place pre-orders with delivery details, and follow order status from your dashboard.",
    icon: Users,
  },
  {
    title: "For farm groups",
    description:
      "Post harvest batches once verified, track reserved kilograms, and manage buyer orders from confirmation to delivery.",
    icon: Truck,
  },
  {
    title: "For admins",
    description:
      "Maintain the crop catalog, verify operator accounts, and oversee harvest batches across the marketplace.",
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  return (
    <div className="flex-1">
      <section className="border-b border-[#E2E8DF] bg-[#F7F9F5]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <StaggerGroup>
            <StaggerItem className="w-fit">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4E8] px-3 py-1 text-xs font-semibold text-[#397246]">
                <Leaf size={14} /> About KrishiHaat
              </span>
            </StaggerItem>
            <StaggerItem>
              <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-[#26332B] sm:text-5xl">
                Fresh harvests from Bangladeshi farms, reserved before they reach the market.
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#59675D]">
                KrishiHaat is a farm-to-home harvest pre-order platform. Verified farm groups publish upcoming harvest batches and buyers reserve fresh produce directly from them with clear, upfront pricing.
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
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <FadeIn inView>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#4D8B57]">How it works</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
            Simple from farm listing to doorstep
          </h2>
        </FadeIn>

        <StaggerGroup className="mt-8 grid gap-5 md:grid-cols-3">
          {steps.map(({ title, description, icon: Icon }) => (
            <StaggerItem
              key={title}
              className="rounded-2xl border border-[#E2E8DF] bg-white p-6 shadow-[0_4px_20px_rgba(36,91,58,0.035)]"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-[#EDF3E8] text-[#245B3A]">
                <Icon size={20} />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-[#26332B]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#68736A]">{description}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      <section className="border-t border-[#E2E8DF] bg-[#F7F9F5]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <FadeIn inView>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4D8B57]">Built for every role</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              One marketplace, three clear roles
            </h2>
          </FadeIn>

          <StaggerGroup className="mt-8 grid gap-5 md:grid-cols-3">
            {roles.map(({ title, description, icon: Icon }) => (
              <StaggerItem
                key={title}
                className="rounded-2xl border border-[#E2E8DF] bg-white p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-[#EDF3E8] text-[#245B3A]">
                    <Icon size={19} />
                  </span>
                  <h3 className="text-base font-semibold text-[#26332B]">{title}</h3>
                </div>
                <p className="mt-4 text-sm leading-6 text-[#68736A]">{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </div>
  );
}
