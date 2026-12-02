import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col justify-center">
      <h1 className="display text-[3.2rem] leading-[0.95]">Lost in the crowd.</h1>
      <p className="mt-3 text-ink/60">This page doesn’t exist.</p>
      <Link href="/" className="btn btn-ink mt-8 self-start px-8 py-4 text-lg">
        Back home
      </Link>
    </div>
  );
}
