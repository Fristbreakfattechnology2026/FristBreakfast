import Timeline, { type TimelineItem } from "@/components/ui/timeline-01-utils/timeline";
import { Badge } from "@/components/ui/badge";

/** Framed "story" block: heading panel, then the timeline, inside thin ruled borders. */
export default function TimelineBlock01({
  badge = "Timeline",
  title,
  lead,
  items,
  footer,
}: {
  badge?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  items: TimelineItem[];
  /** Optional closing panel under the timeline. */
  footer?: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden">
      <div className="container-page">
        <div className="border-b border-line px-1 py-10 md:border-x md:px-10 md:py-16 lg:px-16 lg:py-20">
          <div className="max-w-2xl space-y-4">
            <Badge variant="outline" className="px-3 py-1">{badge}</Badge>
            <div className="space-y-3">
              <h2 className="text-3xl font-extrabold tracking-tight text-teal-950 md:text-4xl lg:text-5xl">{title}</h2>
              {lead && <p className="text-base leading-relaxed text-ink-soft md:text-lg">{lead}</p>}
            </div>
          </div>
        </div>
        <div className="border-line md:border-x">
          <Timeline items={items} />
        </div>
        {footer ? (
          <div className="border-t border-line px-0 py-10 md:border-x md:px-10 md:py-14 lg:px-16">{footer}</div>
        ) : (
          <div className="h-16 border-t md:border-x border-line md:h-24" />
        )}
      </div>
    </section>
  );
}
