import type { Book, Endorsement, Enquiry, Episode, Order, Post, SiteSettings } from "./types";

const cover = (title: string, hue: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='560' viewBox='0 0 400 560'>
      <rect width='400' height='560' fill='${hue}'/>
      <rect x='24' y='24' width='352' height='512' fill='none' stroke='#c9a24b' stroke-width='2'/>
      <text x='200' y='250' text-anchor='middle' font-family='Georgia,serif' font-size='30' fill='#f4ead2'>${title}</text>
      <text x='200' y='500' text-anchor='middle' font-family='Georgia,serif' font-size='16' fill='#c9a24b'>PLACEHOLDER COVER</text>
    </svg>`
  );

export const seedSite: SiteSettings = {
  author_name: "Mr Wale Omolere",
  tagline: "Trainer and consultant in third-party risk management.",
  author_photo_url: "",
  author_bio:
    "Placeholder bio. A long-time trainer and consultant in risk management, advising senior professionals on how to govern the risks that sit outside their own walls.",
  author_experience: [
    "Third-party risk management (TPRM) training and consulting",
    "Risk, compliance and procurement advisory for senior teams",
  ],
  social_links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/" },
    { label: "YouTube", url: "https://www.youtube.com/" },
  ],
  consulting_label: "Consulting",
  consulting_topics: [
    "Third-party risk programme design",
    "Vendor due diligence",
    "Training for my team",
    "Speaking or a podcast appearance",
    "Something else",
  ],
  enquiry_email: "enquiries@example.com",
  youtube_channel_url: "https://www.youtube.com/",
  theme: "dark-gold",
};

export const seedBooks: Book[] = [
  {
    id: "b1",
    slug: "third-party-risk-management-essentials",
    title: "Third-Party Risk Management Essentials",
    subtitle: "A practical guide for senior professionals",
    series: "TPRM Series",
    cover_url: cover("TPRM Essentials", "#15171c"),
    description:
      "A clear, practical introduction to identifying, assessing and governing the risks that come with suppliers, vendors and partners.",
    contents: ["Why third parties are your risk", "Tiering and due diligence", "Contracts and controls", "Monitoring and exit"],
    ebook_price: 15,
    hardcopy_price: 29,
    currency: "USD",
    hardcopy_available: true,
    status: "published",
  },
  {
    id: "b2",
    slug: "vendor-due-diligence-playbook",
    title: "The Vendor Due Diligence Playbook",
    subtitle: "Questions that matter before you sign",
    series: "TPRM Series",
    cover_url: cover("Due Diligence Playbook", "#1d1a14"),
    description: "A working playbook of checklists and questions for onboarding vendors with confidence.",
    contents: ["Scoping the review", "Financial and operational checks", "Security and privacy", "Red flags"],
    ebook_price: 12,
    hardcopy_price: 25,
    currency: "USD",
    hardcopy_available: true,
    status: "published",
  },
  {
    id: "b3",
    slug: "fourth-party-risk",
    title: "Fourth-Party Risk",
    subtitle: "Seeing past your suppliers",
    series: "TPRM Series",
    cover_url: cover("Fourth-Party Risk", "#14181f"),
    description: "How to understand and manage concentration risk in your extended supply chain.",
    contents: ["Mapping dependencies", "Concentration risk", "Resilience testing"],
    ebook_price: 12,
    hardcopy_price: 0,
    currency: "USD",
    hardcopy_available: false,
    status: "published",
  },
];

export const seedEpisodes: Episode[] = [
  {
    id: "e1",
    title: "Chapter 1 review: Why third parties are your risk",
    description: "A short audio-first review of the opening chapter.",
    youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    type: "audio",
    book_id: "b1",
    chapter: "Chapter 1",
    published_at: "2026-11-20",
  },
  {
    id: "e2",
    title: "Chapter 2 review: Tiering and due diligence",
    description: "How to decide which vendors deserve the deepest scrutiny.",
    youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    type: "audio",
    book_id: "b1",
    chapter: "Chapter 2",
    published_at: "2026-11-27",
  },
];

export const seedPosts: Post[] = [
  {
    id: "p1",
    slug: "why-tprm-is-a-board-topic",
    title: "Why third-party risk is now a board topic",
    subtitle: "",
    summary: "Regulators and boards are asking harder questions about suppliers. Here is what changed.",
    body: "<p>Placeholder article body. Replace in the dashboard.</p><h2>What changed</h2><ul><li>Regulatory attention</li><li>Concentration risk</li></ul>",
    status: "published",
    published_at: "2026-11-15",
    updated_at: "2026-11-15",
  },
  {
    id: "p2",
    slug: "draft-on-contract-controls",
    title: "Contract controls that actually help",
    summary: "A draft post on contract clauses.",
    body: "<p>Draft body.</p>",
    status: "draft",
    updated_at: "2026-11-25",
  },
];

export const seedEndorsements: Endorsement[] = [
  {
    id: "n1",
    reviewer_name: "Placeholder Reviewer",
    reviewer_title: "Chief Risk Officer",
    organisation: "Example Bank",
    quote: "Clear, practical and immediately useful for our procurement and risk teams.",
    status: "published",
  },
];

export const seedOrders: Order[] = [
  {
    id: "o1001",
    buyer_name: "Ada Obi",
    buyer_email: "ada@example.com",
    items: [{ book_id: "b1", title: "Third-Party Risk Management Essentials", format: "hardcopy", qty: 1, unit_price: 29 }],
    total: 29,
    currency: "USD",
    payment_ref: "pi_mock_001",
    status: "paid",
    shipping_address: { name: "Ada Obi", line1: "1 Example Street", city: "Lagos", postcode: "100001", country: "Nigeria" },
    fulfilment_status: "to_ship",
    created_at: "2026-11-28",
  },
  {
    id: "o1002",
    buyer_name: "Tunde Bello",
    buyer_email: "tunde@example.com",
    items: [{ book_id: "b2", title: "The Vendor Due Diligence Playbook", format: "ebook", qty: 1, unit_price: 12 }],
    total: 12,
    currency: "USD",
    payment_ref: "pi_mock_002",
    status: "paid",
    fulfilment_status: "n/a",
    download_url: "#mock-download",
    created_at: "2026-11-29",
  },
];

export const seedEnquiries: Enquiry[] = [
  {
    id: "q1",
    name: "Chika Eze",
    email: "chika@example.com",
    organisation: "Example Holdings",
    role: "Head of Procurement",
    topic: "Third-party risk programme design",
    message: "We would like help designing a TPRM programme for 300 suppliers.",
    status: "new",
    created_at: "2026-11-30",
  },
];
