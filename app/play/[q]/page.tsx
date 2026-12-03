import { redirect } from "next/navigation";

/** Old per-question links (/play/3) now land on the one game page, at your next question. */
export default function OldQuestionLink() {
  redirect("/play");
}
