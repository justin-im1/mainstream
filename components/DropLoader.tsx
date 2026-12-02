/** Loading: invisible for quick loads; after half a second, a single stripe grows in. */
export default function DropLoader() {
  return (
    <div className="flex-1 grid place-items-center" aria-label="Loading" role="status">
      <div className="ms-late">
        <div className="ms-grow flex h-1.5 w-20 gap-[2px]">
          <span className="flex-[3] bg-ink/80" />
          <span className="flex-1 bg-accent" />
          <span className="flex-[2] bg-ink/80" />
        </div>
      </div>
    </div>
  );
}
