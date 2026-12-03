import { redirect } from "next/navigation";

/** Old reveal links (/play/3/reveal) now land on the one game page. */
export default function OldRevealLink() {
  redirect("/play");
}
