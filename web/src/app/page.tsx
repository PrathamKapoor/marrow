import { MotionConfig } from "motion/react";
import { Hero } from "@/components/Hero";
import { Light } from "@/components/Light";
import { Products } from "@/components/Products";
import { Sandbox } from "@/components/Sandbox";
import { Workspace } from "@/components/Workspace";
import { REPO } from "@/lib/facts";

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <Hero />
      <main className="overflow-x-clip">
        <Workspace />
        <Sandbox />
        <Products />
      </main>
      <footer className="relative isolate overflow-hidden">
        <Light center={[-0.9, -2.3]} radius={2.8} width={0.56} speed={1} className="mask-t-from-88%" />
        <p aria-hidden="true" className="mx-auto max-w-[1360px] px-6 pt-[clamp(180px,24vw,420px)] font-display text-[clamp(96px,34.5vw,498px)] font-bold -indent-[0.045em] leading-[0.8] tracking-[-0.03em] max-sm:px-4">Marrow</p>
        <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-x-8 gap-y-2 px-6 py-8 text-small text-muted max-sm:px-4">
          <p>Built by Rushil for the Sarvam Year-End Hackathon, December 2026</p>
          <a href={REPO} className="-my-1 py-1 hover:text-bone">Source on GitHub</a>
        </div>
      </footer>
    </MotionConfig>
  );
}
