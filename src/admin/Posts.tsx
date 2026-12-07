import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, type Post, type PublishStatus } from "../api";
import { Confirm, ErrorBox, Field, Loading } from "../components/ui";
import { fmtDate, sanitize, useAsync } from "../lib";
import { Badge, Head, UploadButton } from "./shared";

export default function Posts() {
  const { data, loading, error, setData } = useAsync(() => api.adminPosts());
  const [filter, setFilter] = useState(""); const [del, setDel] = useState<Post | null>(null);
  const rows = (data ?? []).filter((p) => !filter || p.status === filter).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const toggle = async (p: Post) => { const s = await api.setPostStatus(p.id, p.status === "published" ? "unpublished" : "published"); setData(data!.map((x) => (x.id === p.id ? s : x))); };
  return (
    <>
      <Head title="Blog posts">
        <select className="input" style={{ width: "auto" }} aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All</option><option value="draft">Draft</option><option value="published">Published</option><option value="unpublished">Unpublished</option></select>
        <Link className="btn" to="/admin/posts/new">Create post</Link>
      </Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <div className="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th></th></tr></thead>
        <tbody>{rows.map((p) => <tr key={p.id}><td><strong>{p.title}</strong></td><td>{p.category}</td><td><Badge v={p.status} /></td><td>{fmtDate(p.published_at ?? p.updated_at)}</td>
          <td className="row"><Link className="btn ghost small" to={`/admin/posts/${p.id}`}>Edit</Link>
            <button className="btn ghost small" onClick={() => toggle(p)}>{p.status === "published" ? "Unpublish" : "Publish"}</button>
            <button className="btn danger small" onClick={() => setDel(p)}>Delete</button></td></tr>)}
          {!rows.length && <tr><td colSpan={5} className="muted">No posts.</td></tr>}</tbody></table></div>}
      {del && <Confirm title="Delete post permanently?" body={`“${del.title}” will be removed and cannot be recovered. To take it offline but keep it, use Unpublish instead.`} onCancel={() => setDel(null)}
        onConfirm={async () => { await api.deletePost(del.id); setData(data!.filter((x) => x.id !== del.id)); setDel(null); }} />}
    </>
  );
}

export function RichText({ value, onChange, label = "Body" }: { value: string; onChange: (html: string) => void; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) ref.current.innerHTML = sanitize(value); /* initial only */ }, []); // eslint-disable-line
  const cmd = (c: string, v?: string) => { ref.current?.focus(); document.execCommand(c, false, v); onChange(ref.current!.innerHTML); };
  const link = () => { const u = prompt("Link URL (https://…)"); if (u && /^https?:\/\//.test(u)) cmd("createLink", u); };
  return (
    <div className="field"><label id="body-l">{label}</label>
      <div className="editor-toolbar" role="toolbar" aria-label="Formatting">
        {[["Heading", () => cmd("formatBlock", "h2")], ["Subheading", () => cmd("formatBlock", "h3")], ["Paragraph", () => cmd("formatBlock", "p")], ["Bold", () => cmd("bold")], ["Italic", () => cmd("italic")],
          ["Bullets", () => cmd("insertUnorderedList")], ["Numbered", () => cmd("insertOrderedList")], ["Quote", () => cmd("formatBlock", "blockquote")], ["Link", link]].map(([l, fn]) => (
          <button type="button" key={l as string} className="btn ghost small" onClick={fn as () => void}>{l as string}</button>))}
        <UploadButton label="Image" accept="image/*" onDone={(u) => cmd("insertImage", u)} />
      </div>
      <div ref={ref} className="editor prose" contentEditable role="textbox" aria-multiline aria-labelledby="body-l" suppressContentEditableWarning onInput={() => onChange(ref.current!.innerHTML)} />
    </div>
  );
}

export function PostEditor() {
  const { id = "new" } = useParams(); const nav = useNavigate();
  const { data, loading } = useAsync(async () => (id === "new" ? null : api.adminPost(id)), [id]);
  const [p, setP] = useState<Partial<Post> | null>(null);
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { setP(data ?? { title: "", subtitle: "", category: "TPRM", summary: "", body: "", status: "draft", slug: "", cover_url: "", seo_title: "", seo_description: "" }); }, [data]);
  if (loading || !p) return <Loading />;
  const set = <K extends keyof Post>(k: K, v: Post[K]) => setP({ ...p, [k]: v });

  async function save(status: PublishStatus) {
    setErr(""); setMsg("");
    if (!p!.title?.trim()) return setErr("Title is required.");
    if (status === "published" && !p!.summary?.trim()) return setErr("Add a summary before publishing.");
    setBusy(true);
    try {
      const saved = await api.savePost({ ...p, body: sanitize(p!.body ?? ""), status });
      setMsg(status === "published" ? "Published." : status === "unpublished" ? "Unpublished." : "Saved as draft.");
      if (id === "new") nav(`/admin/posts/${saved.id}`, { replace: true }); else setP(saved);
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  const live = p.status === "published";
  return (
    <div style={{ maxWidth: 820 }}>
      <Head title={id === "new" ? "Create post" : "Edit post"}><Badge v={p.status ?? "draft"} /><Link to="/admin/posts" className="btn ghost small">← Posts</Link></Head>
      {err && <ErrorBox message={err} />}{msg && <div className="alert ok" role="status">{msg}</div>}
      <Field label="Title">{(x) => <input {...x} value={p.title} onChange={(e) => set("title", e.target.value)} />}</Field>
      <Field label="Subtitle">{(x) => <input {...x} value={p.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} />}</Field>
      <div className="form-grid">
        <Field label="Category" hint="Type a new one or reuse an existing category.">{(x) => <input {...x} list="cats" value={p.category ?? ""} onChange={(e) => set("category", e.target.value)} />}</Field>
        <Field label="Author">{(x) => <input {...x} value={p.author ?? ""} onChange={(e) => set("author", e.target.value)} />}</Field>
      </div>
      <datalist id="cats">{["TPRM", "Regulation", "Cybersecurity", "GRC", "Resilience"].map((c) => <option key={c} value={c} />)}</datalist>
      <label className="row" style={{ marginBottom: "1rem" }}><input type="checkbox" checked={!!p.featured} onChange={(e) => set("featured", e.target.checked)} /> Feature on the blog home</label>
      <Field label="Summary" hint="Shown in the post list and used for sharing.">{(x) => <textarea {...x} style={{ minHeight: 80 }} value={p.summary} onChange={(e) => set("summary", e.target.value)} />}</Field>
      <RichText value={p.body ?? ""} onChange={(h) => set("body", h)} />
      <div className="field"><label>Cover image</label><div className="row">{p.cover_url && <img src={p.cover_url} alt="Cover" style={{ height: 60, borderRadius: 4 }} />}<UploadButton label="Upload cover" accept="image/*" onDone={(u) => set("cover_url", u)} /></div></div>
      <div className="card" style={{ marginBottom: "1.25rem" }}><h3>SEO</h3>
        <Field label="URL slug" hint="Leave blank to generate from the title.">{(x) => <input {...x} value={p.slug ?? ""} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />}</Field>
        <Field label="SEO title">{(x) => <input {...x} value={p.seo_title ?? ""} onChange={(e) => set("seo_title", e.target.value)} />}</Field>
        <Field label="SEO description">{(x) => <textarea {...x} style={{ minHeight: 70 }} value={p.seo_description ?? ""} onChange={(e) => set("seo_description", e.target.value)} />}</Field></div>
      <div className="row">
        <button className="btn ghost" disabled={busy} onClick={() => save(live ? "published" : p.status === "unpublished" ? "unpublished" : "draft")}>{live ? "Update" : "Save as draft"}</button>
        {live ? <button className="btn secondary" disabled={busy} onClick={() => save("unpublished")}>Unpublish</button> : <button className="btn" disabled={busy} onClick={() => save("published")}>Publish</button>}
      </div>
    </div>
  );
}
