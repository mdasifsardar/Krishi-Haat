// Present KrishiHaat's farm-to-home story beside the registration form.
import { Leaf, MapPin, ShieldCheck, Sprout, Truck } from "lucide-react";

// Keep the platform's three main promises together for easy page-level reuse.
const benefits = [
  {
    icon: Sprout,
    title: "Know who grew it",
    detail: "Meet verified local farmer groups.",
  },
  {
    icon: Truck,
    title: "Harvested for you",
    detail: "Reserve produce before harvest day.",
  },
  {
    icon: ShieldCheck,
    title: "A fairer food chain",
    detail: "Your order supports better farm prices.",
  },
];

export default function RegisterHero() {
  return (
    <section
      aria-label="About KrishiHaat"
      className="relative flex min-h-[270px] flex-col justify-between overflow-hidden bg-[#245B3A] bg-cover bg-center p-6 text-white sm:min-h-[330px] sm:p-9 lg:min-h-full lg:p-12"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(20,51,32,0.18) 0%, rgba(20,51,32,0.88) 100%), url('https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1400&q=90')",
      }}
    >
      <div className="absolute -right-20 -top-24 size-64 rounded-full border border-white/20 sm:size-80" />
      <div className="absolute -right-8 -top-12 size-44 rounded-full border border-white/15 sm:size-60" />

      <div className="relative z-10 flex items-center gap-2 text-sm font-semibold tracking-wide text-white/95">
        <span className="grid size-9 place-items-center rounded-xl bg-white/15 backdrop-blur-sm">
          <Leaf size={19} />
        </span>
        GROWN WITH CARE IN BANGLADESH
      </div>

      <div className="relative z-10 mt-10 max-w-lg lg:mt-auto lg:pb-9">
        <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#E8C778]">
          CLOSER TO THE SOURCE
        </p>
        <h1 className="max-w-md text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl lg:text-5xl">
          Good food begins with a good connection.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
          Join a more thoughtful way to bring seasonal harvests from local farms
          to your home.
        </p>

        {/* Show the platform's key benefits once there is room on the screen. */}
        <div className="mt-7 hidden space-y-4 sm:block">
          {benefits.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-[#F1D68E]">
                <Icon size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-xs text-white/70">{detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/10 px-3.5 py-2 text-xs font-medium text-white/90 backdrop-blur-sm">
          <MapPin size={14} className="text-[#F1D68E]" /> From
          Bangladesh&apos;s farms to your table
        </div>
      </div>
    </section>
  );
}
