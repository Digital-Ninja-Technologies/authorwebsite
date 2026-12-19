import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, type Format, type ShippingAddress } from "../api";
import { Cover, ErrorBox, Field, Loading } from "../components/ui";
import { Seo } from "../components/Seo";
import { isEmail, money, useAsync } from "../lib";
import { track } from "../analytics";

export default function Checkout() {
  const { slug = "" } = useParams();
  const [sp] = useSearchParams();
  const { data: book, loading, error } = useAsync(() => api.getBook(slug), [slug]);
  const [format, setFormat] = useState<Format>(sp.get("format") === "hardcopy" ? "hardcopy" : "ebook");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [addr, setAddr] = useState<ShippingAddress>({ name: "", line1: "", line2: "", city: "", postcode: "", country: "", phone: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [fail, setFail] = useState("");

  useEffect(() => { if (format === "ebook") setQty(1); }, [format]);
  if (loading) return <Loading />;
  if (error || !book) return <div className="container"><ErrorBox message={error ?? "Book not found"} /></div>;

  const hard = format === "hardcopy";
  const unit = hard ? book.hardcopy_price : book.ebook_price;
  const setA = (k: keyof ShippingAddress) => (e: { target: { value: string } }) => setAddr({ ...addr, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault(); setFail("");
    const er: Record<string, string> = {};
    if (!name.trim()) er.name = "Enter your name.";
    if (!isEmail(email)) er.email = "Enter a valid email address.";
    if (hard) (["name", "line1", "city", "postcode", "country"] as const).forEach((k) => { if (!addr[k]?.trim()) er["a_" + k] = "Required."; });
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const { checkout_url } = await api.createCheckout({
        items: [{ book_id: book!.id, format, qty }], buyer_name: name, buyer_email: email,
        shipping_address: hard ? addr : undefined,
      });
      track("begin_checkout", { book: book!.slug, format, value: unit * qty });
      window.location.href = checkout_url; // hand-off to Stripe Checkout (card data never touches this app)
    } catch (x) { setFail((x as Error).message || "Something went wrong. Please try again."); setBusy(false); }
  }

  return (
    <section className="section">
      <Seo title="Checkout" />
      <div className="container two-col" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
        <form onSubmit={submit} noValidate>
          <h1>Checkout</h1>
          {fail && <ErrorBox message={fail} />}
          <div className="form-grid">
            <Field label="Full name" error={errs.name}>{(p) => <input {...p} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}</Field>
            <Field label="Email" error={errs.email} hint="Your receipt and e-copy link are sent here.">{(p) => <input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />}</Field>
          </div>
          {hard && (
            <>
              <h3>Shipping address</h3>
              <Field label="Recipient name" error={errs.a_name}>{(p) => <input {...p} value={addr.name} onChange={setA("name")} autoComplete="shipping name" />}</Field>
              <Field label="Address line 1" error={errs.a_line1}>{(p) => <input {...p} value={addr.line1} onChange={setA("line1")} autoComplete="shipping address-line1" />}</Field>
              <Field label="Address line 2 (optional)">{(p) => <input {...p} value={addr.line2} onChange={setA("line2")} autoComplete="shipping address-line2" />}</Field>
              <div className="form-grid">
                <Field label="City" error={errs.a_city}>{(p) => <input {...p} value={addr.city} onChange={setA("city")} autoComplete="shipping address-level2" />}</Field>
                <Field label="Postcode" error={errs.a_postcode}>{(p) => <input {...p} value={addr.postcode} onChange={setA("postcode")} autoComplete="shipping postal-code" />}</Field>
                <Field label="Country" error={errs.a_country}>{(p) => <input {...p} value={addr.country} onChange={setA("country")} autoComplete="shipping country-name" />}</Field>
                <Field label="Phone (optional)">{(p) => <input {...p} type="tel" value={addr.phone} onChange={setA("phone")} autoComplete="shipping tel" />}</Field>
              </div>
            </>
          )}
          <button className="btn" disabled={busy}>{busy ? "Redirecting to secure payment…" : "Continue to payment"}</button>
          <p className="muted" style={{ fontSize: ".85rem", marginTop: "1rem" }}>Payment is taken on Stripe’s secure page. Card details never pass through this site.</p>
        </form>

        <aside className="card" aria-label="Order summary" style={{ alignSelf: "start" }}>
          <h3>Order summary</h3>
          <div className="row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
            <div style={{ width: 70, flex: "0 0 70px" }}><Cover book={book} alt={false} /></div>
            <div><strong>{book.title}</strong>
              <div className="muted">{hard ? "Hard copy" : "E-copy"}</div></div>
          </div>
          {book.hardcopy_available && (
            <div className="field" style={{ marginTop: "1rem" }}>
              <label htmlFor="fmt">Format</label>
              <select id="fmt" value={format} onChange={(e) => setFormat(e.target.value as Format)}>
                <option value="ebook">E-copy — {money(book.ebook_price, book.currency)}</option>
                <option value="hardcopy">Hard copy — {money(book.hardcopy_price, book.currency)}</option>
              </select>
            </div>
          )}
          {hard && (
            <div className="field"><label htmlFor="qty">Quantity</label>
              <input id="qty" type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(10, +e.target.value || 1)))} /></div>
          )}
          <hr style={{ borderColor: "var(--border)" }} />
          <div className="row" style={{ justifyContent: "space-between" }}><strong>Total</strong><strong className="price">{money(unit * qty, book.currency)}</strong></div>
          <p style={{ marginTop: "1rem" }}><Link to={`/books/${book.slug}`}>← Back to book</Link></p>
        </aside>
      </div>
    </section>
  );
}

export function CheckoutSuccess() {
  const [sp] = useSearchParams();
  const id = sp.get("session_id") ?? "";
  const { data: order, loading, error } = useAsync(() => api.getOrderBySession(id), [id]);
  useEffect(() => { if (order) track("purchase", { value: order.total, currency: order.currency, order_id: order.id }); }, [order]);
  if (loading) return <Loading label="Confirming your order…" />;
  return (
    <section className="section"><div className="container narrow">
      <Seo title="Order confirmed" />
      {error || !order ? (
        <><h1>We’re confirming your payment</h1><p className="muted">If you were charged, your order will appear shortly and a confirmation email will be sent. Contact us if you hear nothing.</p></>
      ) : (
        <div className="stack">
          <p className="eyebrow">Thank you</p><h1>Order confirmed</h1>
          <p className="muted">A receipt has been sent to {order.buyer_email}.</p>
          <div className="card">
            {order.items.map((i, n) => <div key={n} className="row" style={{ justifyContent: "space-between" }}><span>{i.title ?? "Book"} — {i.format === "ebook" ? "E-copy" : "Hard copy"} × {i.qty}</span><span>{money(i.unit_price * i.qty, order.currency)}</span></div>)}
            <hr style={{ borderColor: "var(--border)" }} /><strong>Total {money(order.total, order.currency)}</strong>
          </div>
          {order.download_url && <a className="btn" href={order.download_url} download>Download your e-copy</a>}
          {order.items.some((i) => i.format === "hardcopy") && <p className="muted">Your hard copy will be posted to the address you provided.</p>}
          <Link to="/books" className="btn ghost">Back to books</Link>
        </div>
      )}
    </div></section>
  );
}

export function CheckoutCancelled() {
  return (
    <section className="section"><div className="container narrow stack">
      <Seo title="Payment cancelled" />
      <h1>Payment not completed</h1>
      <p className="muted">You have not been charged. You can go back and try again whenever you are ready.</p>
      <div className="row"><Link to="/books" className="btn">Back to books</Link><Link to="/consulting" className="btn ghost">Consulting</Link></div>
    </div></section>
  );
}
