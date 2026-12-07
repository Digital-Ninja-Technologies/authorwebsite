import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, type Format } from "../api";
import { Endorsements, ErrorBox, Loading } from "../components/ui";
import { Seo } from "../components/Seo";
import { money, useAsync } from "../lib";
import { track } from "../analytics";

export default function Book() {
  const { slug = "" } = useParams();
  const nav = useNavigate();
  const { data: book, loading, error } = useAsync(() => api.getBook(slug), [slug]);
  const { data: endorsements } = useAsync(() => api.getEndorsements());
  const [format, setFormat] = useState<Format>("ebook");
  if (loading) return <Loading />;
  if (error || !book) return <div className="container"><ErrorBox message={error ?? "Book not found"} /></div>;

  const opts: { f: Format; label: string; price: number; desc: string; off?: boolean }[] = [
    { f: "ebook", label: "E-copy", price: book.ebook_price, desc: "A PDF download, delivered by email and on your order screen straight after payment." },
    { f: "hardcopy", label: "Hard copy", price: book.hardcopy_price, desc: "A printed copy posted to your address.", off: !book.hardcopy_available },
  ];
  const buy = () => { track("begin_checkout", { book: book.slug, format }); nav(`/checkout/${book.slug}?format=${format}`); };

  return (
    <>
      <Seo title={book.title} description={book.description} image={book.cover_url.startsWith("data:") ? undefined : book.cover_url} type="book" />
      <section className="section">
        <div className="container book-detail">
          <img src={book.cover_url} alt={`Cover of ${book.title}`} width={400} height={560} />
          <div>
            {book.series && <p className="eyebrow">{book.series}</p>}
            <h1 style={{ fontSize: "2.4rem" }}>{book.title}</h1>
            {book.subtitle && <p className="lead muted">{book.subtitle}</p>}
            <p>{book.description}</p>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="sr-only">Choose a format</legend>
              <div className="formats">
                {opts.map((o) => (
                  <label key={o.f} className={`format${format === o.f ? " selected" : ""}${o.off ? " disabled" : ""}`}>
                    <input type="radio" name="format" checked={format === o.f} disabled={o.off} onChange={() => setFormat(o.f)} />
                    <strong>{o.label}</strong>
                    <span className="price">{o.off ? "Unavailable" : money(o.price, book.currency)}</span>
                    <span className="muted" style={{ fontSize: ".9rem" }}>{o.desc}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button className="btn" onClick={buy}>Buy {format === "ebook" ? "e-copy" : "hard copy"}</button>
            {book.contents.length > 0 && (
              <div style={{ marginTop: "2.5rem" }}>
                <h3>Contents</h3>
                <ol className="contents muted">{book.contents.map((c) => <li key={c}>{c}</li>)}</ol>
              </div>
            )}
          </div>
        </div>
      </section>
      <Endorsements items={endorsements ?? []} bookId={book.id} />
    </>
  );
}
