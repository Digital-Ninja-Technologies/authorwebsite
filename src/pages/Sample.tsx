import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { Cover, ErrorBox, Loading } from "../components/ui";
import { Seo } from "../components/Seo";
import { money, sanitize, useAsync } from "../lib";
import { track } from "../analytics";

export default function Sample() {
  const { slug = "" } = useParams();
  const nav = useNavigate();
  const { data: book, loading, error } = useAsync(() => api.getBook(slug), [slug]);
  if (loading) return <Loading />;
  if (error || !book) return <div className="container"><ErrorBox message={error ?? "Book not found"} /></div>;
  if (!book.sample_chapter_html) return (
    <section className="section"><div className="container narrow stack">
      <h1>No sample available yet</h1><p className="muted">A free chapter for this book has not been published.</p>
      <Link to={`/books/${book.slug}`} className="btn">Back to the book</Link>
    </div></section>
  );
  const buy = (format: "ebook" | "hardcopy") => { track("begin_checkout", { book: book.slug, format, from: "sample" }); nav(`/checkout/${book.slug}?format=${format}`); };
  return (
    <>
      <Seo title={`Free sample: ${book.title}`} description={`Read a free chapter of ${book.title} before you buy.`} />
      <section className="section">
        <div className="container">
          <div className="page-head">
            <p className="eyebrow">Free sample chapter</p>
            <h1>{book.sample_chapter_title || "Sample chapter"}</h1>
            <p className="lede" style={{ marginTop: "1rem" }}>From <Link to={`/books/${book.slug}`}><strong>{book.title}</strong></Link>{book.subtitle && `: ${book.subtitle}`}</p>
          </div>
          <div className="sample">
            <div className="prose" dangerouslySetInnerHTML={{ __html: sanitize(book.sample_chapter_html) }} />
            <aside className="sample__buy card" aria-label="Buy this book">
              <div style={{ maxWidth: 160 }}><Cover book={book} alt={false} /></div>
              <h3 style={{ marginTop: "1rem" }}>{book.title}</h3>
              <p className="muted" style={{ fontSize: ".9rem", margin: ".5rem 0 1rem" }}>Enjoyed the preview? Get the full book.</p>
              <div className="stack">
                <button className="btn wide" onClick={() => buy("ebook")}>E-copy · {money(book.ebook_price, book.currency)}</button>
                {book.hardcopy_available && <button className="btn secondary wide" onClick={() => buy("hardcopy")}>Hard copy · {money(book.hardcopy_price, book.currency)}</button>}
              </div>
            </aside>
          </div>
          <div className="card reveal" style={{ marginTop: "3rem", textAlign: "center" }}>
            <p className="eyebrow" style={{ justifyContent: "center" }}>End of preview</p>
            <h2>Keep reading.</h2>
            <p className="muted" style={{ margin: "1rem auto 1.5rem", maxWidth: "46ch" }}>The full book continues with {book.contents.slice(1, 3).join(", ").toLowerCase() || "the rest of the lifecycle"} and more.</p>
            <div className="row" style={{ justifyContent: "center" }}>
              <button className="btn" onClick={() => buy("ebook")}>Buy the e-copy <span className="arw" aria-hidden="true">→</span></button>
              <Link to={`/books/${book.slug}`} className="btn ghost">Back to the book</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
