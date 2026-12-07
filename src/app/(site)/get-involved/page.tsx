import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";
import { GetInvolvedTabs } from "@/components/site/forms";

export const metadata: Metadata = { title: "Get involved" };

export default function GetInvolvedPage() {
  return (
    <>
      <PageHero image="/images/volunteers-boxes.webp"
        eyebrow="Get involved"
        title="Find your place at the breakfast table."
        lead="Choose how you'd like to help. Every form takes about two minutes, and we reply personally."
      />
      <section className="section !pt-10 sm:!pt-14">
        <div className="container-page">
          <GetInvolvedTabs />
        </div>
      </section>
    </>
  );
}
