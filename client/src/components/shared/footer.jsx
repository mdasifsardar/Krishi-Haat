"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Mail, MapPin, Phone, Sprout, Truck, ShieldCheck } from "lucide-react";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "All Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/ai-assistant" },
  { label: "About KrishiHaat", href: "/about" },
];

const accountLinks = [
  { label: "Login", href: "/login" },
  { label: "Create Account", href: "/register" },
  { label: "My Dashboard", href: "/dashboard" },
];

export default function Footer() {
  const pathname = usePathname();

  // Dashboard pages use their own full-height workspace without the public footer.
  if (pathname?.startsWith("/dashboard")) return null;

  return (
    <footer className="mt-auto border-t border-[#DCE4D8] bg-[#1F3D2B] text-[#E7F0E4]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-xl bg-[#EAF4E8] text-[#245B3A]">
                <Leaf size={22} />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                Krishi<span className="text-[#8FC79A]">Haat</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#B9CEB8]">
              Connecting Bangladeshi farm groups with buyers through transparent
              harvest pre-orders, fair pricing, and farm-to-home delivery.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-[#D8E7D5]">
                <ShieldCheck size={13} /> Verified farms
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-[#D8E7D5]">
                <Truck size={13} /> Home delivery
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#A9C6A8]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#D8E7D5] transition hover:text-white hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#A9C6A8]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#D8E7D5] transition hover:text-white hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#A9C6A8]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#D8E7D5]">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[#8FC79A]" />
                <span>Rajshahi, Bangladesh</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail size={16} className="mt-0.5 shrink-0 text-[#8FC79A]" />
                <a
                  href="mailto:support@krishihaat.com"
                  className="transition hover:text-white hover:underline"
                >
                  support@krishihaat.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={16} className="mt-0.5 shrink-0 text-[#8FC79A]" />
                <span>+880 1700-000000</span>
              </li>
            </ul>
            <Link
              href="/batches"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#3E7B4F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4D8B57]"
            >
              <Sprout size={14} /> Browse fresh harvests
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9DB69D] sm:flex-row">
          <p>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>
          <p>Fresh harvests, pre-ordered directly from verified farm groups.</p>
        </div>
      </div>
    </footer>
  );
}
