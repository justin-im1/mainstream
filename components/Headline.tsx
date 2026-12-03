/** The home poster: the question the whole game asks. */
export default function Headline() {
  return (
    <header className="mt-[min(2.25rem,3.5dvh)]">
      <h1
        className="ms-rise mega uppercase leading-[0.86] text-[max(3.4rem,min(calc(100cqw/3.1),calc((100dvh-29rem)/3.44)))] -ml-[0.03em]"
        aria-label="Are you mainstream?"
      >
        Are
        <br />
        you
        <br />
        main
        <br />
        stream<span className="text-accent">?</span>
      </h1>
    </header>
  );
}
