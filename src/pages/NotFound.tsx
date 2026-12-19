import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";
export default function NotFound() {
  return <section className="section"><div className="container narrow stack"><Seo title="Page not found" /><h1>Page not found</h1><Link to="/" className="btn">Home</Link></div></section>;
}
