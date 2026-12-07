import type { ReactNode } from "react";
import { useId } from "react";
import { Link } from "react-router-dom";
import type { Book, Endorsement } from "../api";
import { money } from "../lib";

export function Field({ label, error, hint, children }: {
  label: string; error?: string; hint?: string; children: (p: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": error ? id + "-e" : undefined })}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <span className="err" id={id + "-e"} role="alert">{error}</span>}
    </div>
  );
}

export const Loading = ({ label = "Loading…" }: { label?: string }) => <div className="state" role="status">{label}</div>;
export const ErrorBox = ({ message }: { message: string }) => <div className="alert error" role="alert">{message}</div>;

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="book-card">
      <Link to={`/books/${book.slug}`}>
        <img src={book.cover_url} alt={`Cover of ${book.title}`} loading="lazy" width={400} height={560} />
      </Link>
      {book.series && <span className="muted" style={{ fontSize: ".8rem" }}>{book.series}</span>}
      <h3><Link to={`/books/${book.slug}`} style={{ color: "inherit" }}>{book.title}</Link></h3>
      <div className="price">
        {money(book.ebook_price, book.currency)} e-copy{book.hardcopy_available && <> · {money(book.hardcopy_price, book.currency)} hard copy</>}
      </div>
      <Link to={`/books/${book.slug}`} className="btn small" style={{ alignSelf: "flex-start" }}>Buy</Link>
    </article>
  );
}

// Hides itself entirely when there are none, so the layout never looks empty.
export function Endorsements({ items, bookId }: { items: Endorsement[]; bookId?: string }) {
  const list = bookId ? items.filter((e) => !e.book_id || e.book_id === bookId) : items;
  if (!list.length) return null;
  return (
    <section className="section" aria-labelledby="endorse-h">
      <div className="container">
        <p className="eyebrow">Endorsements</p>
        <h2 id="endorse-h">What senior leaders say</h2>
        <div className="quotes">
          {list.map((e) => (
            <blockquote key={e.id} className="card quote" style={{ margin: 0 }}>
              <p>“{e.quote}”</p>
              <cite>{e.reviewer_name}, {e.reviewer_title}, {e.organisation}</cite>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Confirm({ title, body, confirmLabel = "Delete", onConfirm, onCancel }: {
  title: string; body: string; confirmLabel?: string; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dialog stack">
        <h3>{title}</h3><p className="muted">{body}</p>
        <div className="row"><button className="btn danger" onClick={onConfirm} autoFocus>{confirmLabel}</button><button className="btn ghost" onClick={onCancel}>Cancel</button></div>
      </div>
    </div>
  );
}
