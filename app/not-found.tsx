import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center">
      <div className="text-6xl">🏝️</div>
      <h1 className="mt-4 text-3xl font-black">You drifted off course</h1>
      <Link href="/" className="mt-6 rounded-full bg-coral px-8 py-4 text-xl font-black">
        Back to the river
      </Link>
    </div>
  );
}
