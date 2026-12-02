import Link from "next/link";
import Dot from "@/components/Dot";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col justify-center">
      <Dot mood="shook" size={72} />
      <h1 className="display mt-6 text-[3.4rem] leading-[0.95]">
        Lost in the <span className="italic">crowd.</span>
      </h1>
      <p className="mt-3 text-ink/60">This page doesn&apos;t exist.</p>
      <Link href="/" className="btn btn-ink mt-8 self-start px-8 py-4 text-lg">
        Back home
      </Link>
    </div>
  );
}
