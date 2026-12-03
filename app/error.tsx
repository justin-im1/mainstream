"use client";

import BandButton from "@/components/BandButton";
import { useRouter } from "next/navigation";
import Wordmark from "@/components/Wordmark";
import { removeItem } from "@/lib/storage";

/** Something broke: say so plainly, and offer a clean slate for this device. */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  function startFresh() {
    try {
      for (const key of Object.keys(localStorage)) if (key.startsWith("ms:v1:") || key === "ms:done-date") removeItem(key);
    } catch {
      /* storage blocked: nothing saved to clear */
    }
    router.replace("/");
    reset();
  }
  return (
    <div className="flex-1 flex flex-col">
      <div className="flex h-10 items-center">
        <Wordmark />
      </div>
      <p className="meta mt-16">Error</p>
      <h1 className="mega uppercase mt-3 text-[min(calc(100cqw/3.95),14dvh)] leading-[0.86]">
        That
        <br />
        broke<span className="text-accent">.</span>
      </h1>
      <p className="mt-6 text-[17px] text-ink/70 text-pretty">
        Something went wrong on our side. Try again, or start today fresh on this device.
      </p>
      <button onClick={startFresh} className="link self-start mt-5 text-[15px]">
        Start today fresh
      </button>
      <div className="action-bar">
        <BandButton onClick={reset}>Try again</BandButton>
      </div>
    </div>
  );
}
