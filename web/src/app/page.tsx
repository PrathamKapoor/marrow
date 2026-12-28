import { MotionConfig } from "motion/react";
import { Hero } from "@/components/Hero";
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
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-x-8 gap-y-2 px-6 py-8 text-small text-muted max-sm:px-4">
          <p>Built by Rushil for the Sarvam Year-End Hackathon, December 2026</p>
          <a href={REPO} className="-my-1 py-1 hover:text-bone">Source on GitHub</a>
        </div>
      </footer>
    </MotionConfig>
  );
}
