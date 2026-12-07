import { api } from "../api";
import { BookCard, ErrorBox, Loading } from "../components/ui";
import { Seo } from "../components/Seo";
import { useAsync } from "../lib";

export default function Books() {
  const { data, loading, error } = useAsync(() => api.getBooks());
  const groups = (data ?? []).reduce<Record<string, typeof data>>((acc, b) => {
    (acc[b.series || ""] ||= []).push(b); return acc;
  }, {});
  const multi = Object.keys(groups).length > 1;
  return (
    <section className="section">
      <Seo title="Books" description="Books on third-party risk management, as e-copies and hard copies." />
      <div className="container">
        <div className="page-head"><p className="eyebrow">Books</p><h1>The shelf.</h1><p className="lede" style={{ marginTop: "1rem" }}>Every book is available as an e-copy and a hard copy, priced side by side.</p></div>
        {loading && <Loading />}{error && <ErrorBox message={error} />}
        {Object.entries(groups).map(([series, books]) => (
          <div key={series} style={{ marginTop: "2.5rem" }}>
            {multi && series && <h2 style={{ fontSize: "1.3rem" }}>{series}</h2>}
            <div className="grid">{books!.map((b, i) => <BookCard key={b.id} book={b} index={i} />)}</div>
          </div>
        ))}
        {!loading && !error && !data?.length && <div className="state">Books are coming soon.</div>}
      </div>
    </section>
  );
}
