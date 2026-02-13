import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CTASection() {
  return (
    <section className="py-20 sm:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-16 sm:px-12 sm:py-20">
          {/* Background decoration */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute -left-20 -top-20 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -right-20 -bottom-20 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
          </div>

          <div className="relative flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
              Ready to streamline your audits?
            </h2>
            <p className="mt-4 max-w-xl text-lg text-primary-foreground/80">
              Join energy contractors who are saving hours on every audit. Get
              started today with our easy-to-use platform.
            </p>

            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-8 bg-background text-foreground hover:bg-background/90 gap-2 text-base"
              )}
            >
              Get Started Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
