import Link from "next/link";
export default function NotFound() {
  return (
    <section className="format-head directory splash">
      <div>
        <h1>Page not found</h1>
        <p>This resource may have moved.</p>
        <div className="actions">
          <Link href="/resources" className="primary">
            Browse resources
          </Link>
        </div>
      </div>
    </section>
  );
}
