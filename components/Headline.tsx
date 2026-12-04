/** The home poster: the question the whole game asks. Four stacked words, or two lines on short windows. */
export default function Headline() {
  return (
    <header className="mt-[min(2.25rem,3.5dvh)]">
      <h1 className="poster ms-rise mega uppercase leading-[0.86] -ml-[0.03em]" aria-label="Are you mainstream?">
        Are <br className="poster-br" />
        you
        <br />
        main
        <br className="poster-br" />
        stream<span className="text-accent">?</span>
      </h1>
    </header>
  );
}
