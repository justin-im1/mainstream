import { notFound } from "next/navigation";
import ResetProgress from "@/components/ResetProgress";

/** Development only: clears this browser’s saved answers so you can replay. 404 in production. */
export default function ResetPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ResetProgress />;
}
