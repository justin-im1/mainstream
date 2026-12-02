"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";

export default function DiveInButton({ round, questionIds }: { round: number; questionIds: string[] }) {
  const router = useRouter();
  const [state, setState] = useState<{ label: string; href: string }>({ label: "Dive In", href: "/play/1" });

  useEffect(() => {
    const p = getProgress(round);
    const next = questionIds.findIndex((id) => !p[id]);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    if (next === -1) setState({ label: "See your results", href: "/results" });
    else if (next > 0) setState({ label: "Keep swimming", href: `/play/${next + 1}` });
  }, [round, questionIds]);

  return (
    <RippleButton
      onClick={() => router.push(state.href)}
      className="w-full rounded-full bg-coral text-white text-2xl font-black py-5 shadow-[0_10px_30px_-8px_rgba(255,111,97,0.8)] active:scale-[0.98] transition"
    >
      {state.label} 🌊
    </RippleButton>
  );
}
