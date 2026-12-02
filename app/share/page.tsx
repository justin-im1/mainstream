import { redirect } from "next/navigation";
import { connection } from "next/server";
import ShareView from "@/components/ShareView";
import Page from "@/components/Page";
import { currentPhase } from "@/lib/schedule";

export const metadata = { title: "Share" };

export default async function SharePage() {
  await connection();
  const phase = currentPhase();
  if (phase.phase !== "live") redirect("/");
  return (
    <Page>
      <ShareView round={phase.round} />
    </Page>
  );
}
