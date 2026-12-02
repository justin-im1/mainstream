import Link from "next/link";
import Droplet from "@/components/Droplet";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center">
      <Droplet mood="shook" size={92} />
      <h1 className="display mt-6 text-5xl">You drifted off course</h1>
      <p className="hand mt-2 text-xl text-coral-soft -rotate-1">this stream doesn&apos;t go anywhere</p>
      <Link href="/" className="btn btn-coral mt-8 px-10 py-4 text-xl">
        Back to the river
      </Link>
    </div>
  );
}
