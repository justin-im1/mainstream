import Dot from "./Dot";

export default function DropLoader() {
  return (
    <div className="flex-1 grid place-items-center" aria-label="Loading" role="status">
      <div className="ms-bob opacity-80">
        <Dot mood="idle" size={56} />
      </div>
    </div>
  );
}
