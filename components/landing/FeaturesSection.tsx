import { Calendar, ClipboardCheck, FileText, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "Job Management",
    description:
      "Track jobs from lead to completion with an intuitive pipeline view. Never lose track of a prospect again.",
    icon: Calendar,
  },
  {
    title: "Comprehensive Audits",
    description:
      "Collect building, HVAC, and lighting data with guided forms. Capture everything you need on-site.",
    icon: ClipboardCheck,
  },
  {
    title: "Professional Reports",
    description:
      "Generate polished audit reports with a single click. Impress clients with detailed findings.",
    icon: FileText,
  },
  {
    title: "Real-time Insights",
    description:
      "Calculate EUI, identify savings opportunities, and provide actionable recommendations instantly.",
    icon: BarChart3,
  },
];

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

function FeatureCard({ title, description, icon: Icon }: FeatureCardProps) {
  return (
    <div
      className={cn(
        "group relative rounded-xl border bg-card p-6",
        "transition-all duration-200 hover:shadow-lg hover:border-primary/20",
        "dark:hover:bg-card/80"
      )}
    >
      {/* Icon */}
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
        <Icon className="h-6 w-6" />
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-28 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need for energy audits
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Powerful tools designed specifically for energy contractors and
            auditors.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
