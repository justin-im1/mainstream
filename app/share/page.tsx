import { redirect } from "next/navigation";
import { connection } from "next/server";
import ShareView from "@/components/ShareView";
import { currentPhase } from "@/lib/schedule";

export default async function SharePage() {
  await connection();
  const phase = currentPhase();
  if (phase.phase !== "live") redirect("/");
  return <ShareView round={phase.round} />;
}
