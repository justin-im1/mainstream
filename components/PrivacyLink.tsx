import Link from "next/link";

/** The small, always-there link to /privacy, sitting just above the home screen's main button. */
export default function PrivacyLink() {
  return (
    <p className="action-meta !justify-end">
      <Link href="/privacy" className="link !text-ink/45 hover:!text-ink">
        Privacy
      </Link>
    </p>
  );
}
