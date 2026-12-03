import Link from "next/link";
import BandButton from "@/components/BandButton";
import Wordmark from "@/components/Wordmark";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col">
      <div className="flex h-10 items-center pr-11">
        <Link href="/" aria-label="Home">
          <Wordmark />
        </Link>
      </div>
      <div className="flex-1 flex flex-col justify-center">
        <p className="meta">404</p>
        <h1 className="mega uppercase mt-3 text-[min(calc(100cqw/3.95),14dvh)] leading-[0.86]">
          Lost in
          <br />
          the crowd<span className="text-accent">.</span>
        </h1>
        <p className="mt-5 text-[17px] text-ink/60">This page doesn’t exist.</p>
      </div>
      <div className="action-bar">
        <BandButton href="/">Back home</BandButton>
      </div>
    </div>
  );
}
