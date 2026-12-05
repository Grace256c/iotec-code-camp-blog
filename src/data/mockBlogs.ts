export type BlogCategory = 'Architecture' | 'Technology'
export interface ArticleBody { isDemo: boolean; sections: readonly { heading: string; paragraphs: readonly string[] }[] }
export interface BlogPost {
 id: string; title: string; subtitle: string; excerpt: string; category: BlogCategory; badgeLabel: string; date: string; readTime: string; isPaid: boolean; priceLabel: string; priceAmount: string; imageUrl: string; imageAlt: string; imageCaption: string; author: {name: string; role: string}; previewContentHtml: string; fullContentHtml: string; body?: ArticleBody; isDemo?: boolean
}
// Seed fixtures only. Public pages read Convex; paid article bodies are never bundled into the reader UI.
export const MOCK_BLOGS: readonly BlogPost[] = [
  {
    "id": "building-software-that-outlives-us",
    "title": "Building Software That Outlives Us: Principles for Fifty-Year Software Systems",
    "subtitle": "How deliberate constraints, plain-text protocols, and non-extractive architectures insulate creative work from technological decay.",
    "excerpt": "Most digital architectures built today are designed with an expiration timestamp tacitly stamped into their foundations. To build something destined to stand for fifty years requires architectural refusal.",
    "category": "Architecture",
    "badgeLabel": "SYSTEMS & CRAFT",
    "date": "Nov 14, 2026",
    "readTime": "14 min read",
    "isPaid": true,
    "priceLabel": "Paid · UGX 9,500",
    "priceAmount": "UGX 9,500",
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85",
    "imageAlt": "Cold-rack optic matrix at the East African Civic Ledger Archive",
    "imageCaption": "Cold-rack optic matrix at the East African Civic Ledger Archive",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "\n      <p class=\"drop-cap\">Most digital architectures built today are designed with an <strong>expiration timestamp</strong> tacitly stamped into their foundations. They rely on cloud infrastructures that deprecate dependencies bi-annually, <u>telemetry layers that extract user sovereignty</u>, and venture models demanding endless churn over <span style=\"color: #090cc4; font-weight: 500;\">quiet persistence</span>. When we open a book printed in Venice in 1502, the technology of movable type and linen rag paper remains immediately readable, self-contained, and impervious to platform decay.</p>\n      <p>In contrast, a web page or digital tool authored barely a decade ago frequently fails to execute. Third-party script CDNs return <code>HTTP 404</code>, stylesheet frameworks abandon backwards compatibility, and proprietary database schemas trap authorial archives behind vanished corporate logins. To build something destined to stand for fifty years requires <u>rejecting the premise that software must continuously mutate</u> to maintain value.</p>\n      <blockquote>\n        <p>“Longevity is not an accident of good maintenance; it is an active discipline of architectural refusal.”</p>\n        <cite>— THE VENICE STANDARD FOR LONG SOFTWARE (2023)</cite>\n      </blockquote>\n      <p>The foundational doctrine begins with simple, unambiguous <code>ASCII</code> and <code>UTF-8</code> streams. When an application communicates or persists records, it must never obscure that data behind binary black boxes or minified RPC protocols that require complex toolchains just to decipher plain text.</p>\n    ",
    "fullContentHtml": "\n      <p class=\"drop-cap\">Most digital architectures built today are designed with an <strong>expiration timestamp</strong> tacitly stamped into their foundations. They rely on cloud infrastructures that deprecate dependencies bi-annually, <u>telemetry layers that extract user sovereignty</u>, and venture models demanding endless churn over <span style=\"color: #090cc4; font-weight: 500;\">quiet persistence</span>. When we open a book printed in Venice in 1502, the technology of movable type and linen rag paper remains immediately readable, self-contained, and impervious to platform decay.</p>\n      <p>In contrast, a web page or digital tool authored barely a decade ago frequently fails to execute. Third-party script CDNs return <code>HTTP 404</code>, stylesheet frameworks abandon backwards compatibility, and proprietary database schemas trap authorial archives behind vanished corporate logins. To build something destined to stand for fifty years requires <u>rejecting the premise that software must continuously mutate</u> to maintain value.</p>\n      <blockquote>\n        <p>“Longevity is not an accident of good maintenance; it is an active discipline of architectural refusal.”</p>\n        <cite>— THE VENICE STANDARD FOR LONG SOFTWARE (2023)</cite>\n      </blockquote>\n      <p>The foundational doctrine begins with simple, unambiguous <code>ASCII</code> and <code>UTF-8</code> streams. When an application communicates or persists records, it must never obscure that data behind binary black boxes or minified RPC protocols that require complex toolchains just to decipher plain text. In our field experiments documenting <span style=\"color: #9a5b42; font-weight: 600;\">East African civic ledgers</span>, we enforced strict serialization rules.</p>\n      <h2>1. The Four Pillars of Zero-Decay Architecture</h2>\n      <p>Every module introduced into a long-horizon codebase must satisfy four non-negotiable engineering constraints before it is permitted into production:</p>\n      <ul>\n        <li><strong>Self-Contained Dependency Graph:</strong> Zero runtime calls to unpinned external microservices or ephemeral third-party scripts.</li>\n        <li><strong>Human-Inspectable Storage:</strong> Every archival record must remain legible using standard <code>cat</code>, <code>grep</code>, or a basic SQLite shell fifty years from today.</li>\n        <li><strong>Deterministic State Transitions:</strong> State mutations must be <span style=\"color: #166534; font-weight: 600;\">idempotent and verifiable</span> via cryptographic content addressing.</li>\n        <li><strong>Graceful Degradation:</strong> Interfaces must remain <u>fully navigable via keyboard and plain HTML</u> even when client scripts are stripped.</li>\n      </ul>\n      <h2>2. Verifiable Archival Envelope Specification</h2>\n      <p>Below is the canonical header structure we use to seal each monograph in the Kampala cold-storage vault. Notice how the format pairs human-readable metadata headers with an immutable <code>SHA-256</code> content digest:</p>\n      <pre><code>// archival-envelope.ts — Canonical 50-Year Dispatch Record\nexport interface ArchivalEnvelope {\n  readonly schemaVersion: \"1.0.0-static\";\n  readonly dispatchId: string;\n  readonly authoredAtIso: string;\n  readonly sha256Checksum: string;\n  readonly payloadMimeType: \"text/html; charset=utf-8\";\n}\n\nexport function verifyEnvelopeIntegrity(\n  envelope: ArchivalEnvelope,\n  computedHash: string\n): boolean {\n  return envelope.sha256Checksum === computedHash;\n}</code></pre>\n      <h2>3. Operational Checklist for Systems Authors</h2>\n      <p>When migrating an existing publication or distributed ledger toward a <span style=\"color: #090cc4; font-weight: 600;\">fifty-year durability horizon</span>, execute the following sequence in order:</p>\n      <ol>\n        <li>Audit and eliminate transitive runtime dependencies that have changed major versions more than twice in three years.</li>\n        <li>Replace proprietary rich-text binary blobs with <u>canonical, semantic HTML strings</u> stored alongside plain-text summaries.</li>\n        <li>Replicate snapshots across geographically independent cold-storage nodes with <strong>offline verification scripts</strong>.</li>\n      </ol>\n      <p>When we strip away performative complexity, software regains the calm permanence of well-joinered timber and stone.</p>\n    ",
    "isDemo": true
  },
  {
    "id": "quiet-computing-cognitive-silence",
    "title": "Quiet Computing & The Architecture of Cognitive Silence",
    "subtitle": "An inquiry into computational environments that honor human attention spans, examining spatial interfaces and deliberate software restraint.",
    "excerpt": "An inquiry into computational environments that honor human attention spans, examining spatial interfaces and deliberate software restraint.",
    "category": "Architecture",
    "badgeLabel": "ARCHITECTURE & FOCUS",
    "date": "Oct 24, 2026",
    "readTime": "8 min read",
    "isPaid": true,
    "priceLabel": "Paid · UGX 10,000",
    "priceAmount": "UGX 10,000",
    "imageUrl": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    "imageAlt": "Minimalist concrete and timber pavilion beside calm water in morning mist",
    "imageCaption": "Minimalist concrete and timber pavilion beside calm water in morning mist",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "<p>An inquiry into computational environments that honor human attention spans, examining spatial interfaces and deliberate software restraint.</p>",
    "fullContentHtml": "",
    "isDemo": true
  },
  {
    "id": "tactile-typography-modern-os",
    "title": "Tactile Typography in Modern Operating Systems",
    "subtitle": "Exploring physical typesetting traditions to revitalize the clinical sterility of contemporary desktop typography and high-density displays.",
    "excerpt": "Exploring physical typesetting traditions to revitalize the clinical sterility of contemporary desktop typography and high-density displays.",
    "category": "Technology",
    "badgeLabel": "TYPOGRAPHY & SYSTEMS",
    "date": "Nov 02, 2026",
    "readTime": "5 min read",
    "isPaid": false,
    "priceLabel": "Free",
    "priceAmount": "Free",
    "imageUrl": "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=900&q=80",
    "imageAlt": "Traditional movable metal letterpress type blocks arranged on a wooden workbench",
    "imageCaption": "Traditional movable metal letterpress type blocks arranged on a wooden workbench",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "<p>Exploring physical typesetting traditions to revitalize the clinical sterility of contemporary desktop typography and high-density displays.</p>",
    "fullContentHtml": "",
    "isDemo": true
  },
  {
    "id": "distributed-topology-outlast-frenzy",
    "title": "Distributed Topology: Engineering Built to Outlast Frenzy",
    "subtitle": "Lessons drawn from resilient decentralized infrastructure operating across bandwidth-constrained networks in East Africa.",
    "excerpt": "Lessons drawn from resilient decentralized infrastructure operating across bandwidth-constrained networks in East Africa.",
    "category": "Architecture",
    "badgeLabel": "DISTRIBUTED SYSTEMS",
    "date": "Nov 14, 2026",
    "readTime": "12 min read",
    "isPaid": true,
    "priceLabel": "Paid · UGX 5,000",
    "priceAmount": "UGX 5,000",
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
    "imageAlt": "Illuminated server rack cabling inside a dark data center",
    "imageCaption": "Illuminated server rack cabling inside a dark data center",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "<p>Lessons drawn from resilient decentralized infrastructure operating across bandwidth-constrained networks in East Africa.</p>",
    "fullContentHtml": "",
    "isDemo": true
  },
  {
    "id": "anatomy-of-resilient-distributed-systems",
    "title": "The Anatomy of Resilient Distributed Systems",
    "subtitle": "Why modern hyper-scaled topologies frequently collapse under synchronous cascading locks, and how adopting asynchronous partition boundaries creates calm.",
    "excerpt": "Why modern hyper-scaled topologies frequently collapse under synchronous cascading locks, and how adopting asynchronous partition boundaries creates calm.",
    "category": "Architecture",
    "badgeLabel": "SYSTEMS ARCHITECTURE",
    "date": "Nov 21, 2026",
    "readTime": "10 min read",
    "isPaid": false,
    "priceLabel": "Free",
    "priceAmount": "Free",
    "imageUrl": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80",
    "imageAlt": "Sunlit brutalist concrete interior with timber ceiling beams and staircase",
    "imageCaption": "Sunlit brutalist concrete interior with timber ceiling beams and staircase",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "\n      <p class=\"drop-cap\">Cascading failures in distributed systems almost always trace back to a single architectural sin: <strong>unbounded synchronous waiting</strong> across fault domains.</p>\n    ",
    "fullContentHtml": "\n      <p class=\"drop-cap\">Cascading failures in distributed systems almost always trace back to a single architectural sin: <strong>unbounded synchronous waiting</strong> across fault domains. When Service A blocks a thread awaiting Service B, which in turn blocks awaiting Service C, the latency of the entire topology degrades to its slowest tail percentile.</p>\n      <blockquote>\n        <p>“Bulkheads in a ship do not prevent water from entering a breached hull; they prevent one flooded compartment from sinking the vessel.”</p>\n        <cite>— FAULT-TOLERANT TOPOLOGIES (2026)</cite>\n      </blockquote>\n      <h2>Core Isolation Techniques</h2>\n      <ul>\n        <li><strong>Strict Queue Bounds:</strong> Reject excess load at the perimeter with explicit <code>HTTP 429</code> backpressure rather than queuing until memory exhausts.</li>\n        <li><strong>Asynchronous Event Journals:</strong> Decouple write acknowledgement from downstream projection workers using <u>durable ring buffers</u>.</li>\n        <li><strong>Circuit Breakers with Jitter:</strong> Prevent <span style=\"color: #dc2626; font-weight: 600;\">thundering herd retry storms</span> during recovery windows.</li>\n      </ul>\n      <pre><code>export function computeBackoffWithJitter(attempt: number, baseMs = 200): number {\n  const exponential = baseMs * Math.pow(2, Math.min(attempt, 6));\n  const jitter = Math.floor(Math.random() * baseMs);\n  return exponential + jitter;\n}</code></pre>\n    ",
    "body": {
      "isDemo": true,
      "sections": [
        {
          "heading": "Start with a request that can fail",
          "paragraphs": [
            "Imagine a small publishing application that accepts an article, prepares a search index, and sends a subscriber notification. This is a hypothetical example, not a report from a production system. Its purpose is to make the trade-offs of distributed software easier to reason about.",
            "A straightforward implementation performs every operation before replying to the author. That is easy to follow, but it ties the author’s experience to every dependency. If the notification service is unavailable, an otherwise valid article submission may appear to have failed. The first design question is therefore which work must finish before the application can honestly say that it accepted the article."
          ]
        },
        {
          "heading": "Keep the critical transaction small",
          "paragraphs": [
            "For this example, acceptance means recording the article and its publication intent. Keep those related changes in one database transaction. Avoid holding that transaction open while waiting for a remote notification service: a slow dependency can otherwise prolong the time that database resources remain occupied.",
            "When background work must reliably follow a committed change, an outbox is one option. Store a pending event alongside the article in the same transaction, then let a worker deliver it later. This avoids the gap between committing the article and attempting to publish an event separately. It still needs operational care: delivery can fail, workers can stop, and pending events need monitoring."
          ]
        },
        {
          "heading": "Make repeated work safe",
          "paragraphs": [
            "A worker may send a notification successfully and lose its connection before recording that success. Retrying is then reasonable, but the recipient could receive the same notification twice. Treat possible repetition as a design input rather than assuming that every delivery happens exactly once.",
            "Give each event a stable identifier and decide how the receiving operation handles that identifier. A consumer might record completed event IDs with a uniqueness constraint, while an external provider may offer an idempotency key. The protection must cover the side effect itself; checking a flag before an unrelated network call does not make those two operations atomic. Where duplicates cannot be fully prevented, make their impact understandable and manageable."
          ]
        },
        {
          "heading": "Bound the backlog and explain progress",
          "paragraphs": [
            "Moving work into a queue changes when failure is visible; it does not remove failure. If new events arrive faster than workers can process them, the backlog grows. Choose retry limits, delays, and a way to inspect work that repeatedly fails. Unrestricted retries can consume resources without making progress.",
            "The interface should distinguish accepted work from completed work. An author can be told that an article was saved while notification delivery remains pending. That message is more useful than an indefinite spinner or a success label that implies every downstream operation has finished. A status should describe what the system actually knows."
          ]
        },
        {
          "heading": "Test the boundaries, not just the happy path",
          "paragraphs": [
            "For the publishing example, test a notification timeout, a worker restart after delivery, a repeated event, and a database transaction that rolls back. Verify both stored state and visible outcomes. A test that only checks whether an event was queued cannot establish whether a subscriber was notified correctly.",
            "Observe the age of pending work as well as the number of failures. A quiet error log can coexist with a stalled worker that never attempts another delivery. Useful signals connect technical events to user expectations: how long accepted articles wait for indexing, which notifications need attention, and whether recovery is making progress."
          ]
        },
        {
          "heading": "Choose boundaries deliberately",
          "paragraphs": [
            "A queue is not automatically better than a direct call. For a small operation with simple failure handling, synchronous execution may be the clearest choice. Add asynchronous boundaries when the work can finish later and when the application can represent that delay honestly.",
            "Resilience grows from explicit decisions about acceptance, repetition, failure, and recovery. Start with one user action, identify the smallest promise the system can safely make, and test what happens when each dependency breaks. The result is a design whose behavior is easier to explain, operate, and improve."
          ]
        }
      ]
    },
    "isDemo": true
  },
  {
    "id": "memory-allocations-bare-metal",
    "title": "Memory Allocations in Bare-Metal Embedded Runtimes",
    "subtitle": "Deterministic arena allocators, zero-copy ring buffers, and the craft of writing predictable systems software that runs for decades without rebooting.",
    "excerpt": "Deterministic arena allocators, zero-copy ring buffers, and the craft of writing predictable systems software that runs for decades without rebooting.",
    "category": "Technology",
    "badgeLabel": "SYSTEMS & CRAFT",
    "date": "Nov 29, 2026",
    "readTime": "9 min read",
    "isPaid": true,
    "priceLabel": "Paid · UGX 8,000",
    "priceAmount": "UGX 8,000",
    "imageUrl": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    "imageAlt": "Macro photograph of precision circuit board traces and microcontrollers",
    "imageCaption": "Macro photograph of precision circuit board traces and microcontrollers",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "<p>Deterministic arena allocators, zero-copy ring buffers, and the craft of writing predictable systems software that runs for decades without rebooting.</p>",
    "fullContentHtml": "",
    "isDemo": true
  },
  {
    "id": "nordic-architectural-restraint-ui",
    "title": "Nordic Architectural Restraint in Spatial Interfaces",
    "excerpt": "How structural honesty, natural material hierarchies, and negative space from 20th-century civic architecture inform calmer digital workspaces.",
    "category": "Architecture",
    "date": "Dec 05, 2026",
    "readTime": "7 min read",
    "isPaid": false,
    "priceLabel": "Free",
    "imageUrl": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
    "imageAlt": "Clean geometric facade of a modern architectural structure",
    "subtitle": "",
    "badgeLabel": "ARCHITECTURE",
    "priceAmount": "Free",
    "imageCaption": "Clean geometric facade of a modern architectural structure",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "<p>How structural honesty, natural material hierarchies, and negative space from 20th-century civic architecture inform calmer digital workspaces.</p>",
    "fullContentHtml": "",
    "isDemo": true
  },
  {
    "id": "civic-distributed-ledgers-archival",
    "title": "Civic Distributed Ledgers: Archival Protocols",
    "subtitle": "Immutable public registries designed for municipal land records and offline regional verification.",
    "excerpt": "Immutable public registries designed for municipal land records and offline regional verification.",
    "category": "Architecture",
    "badgeLabel": "INFRASTRUCTURE",
    "date": "May 18, 2026",
    "readTime": "11 min read",
    "isPaid": true,
    "priceLabel": "Paid · UGX 5,000",
    "priceAmount": "UGX 5,000",
    "imageUrl": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85",
    "imageAlt": "Clean geometric facade of a modern architectural structure",
    "imageCaption": "Clean geometric facade of a modern architectural structure",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "\n      <p class=\"drop-cap\">Civic registries outlast administrations only when their storage format is <strong>cryptographically self-verifying</strong> and free of vendor lock-in.</p>\n    ",
    "fullContentHtml": "\n      <p class=\"drop-cap\">Civic registries outlast administrations only when their storage format is <strong>cryptographically self-verifying</strong> and free of vendor lock-in.</p>\n    ",
    "isDemo": true
  },
  {
    "id": "thermal-budgeting-compact-runtimes",
    "title": "Thermal Budgeting in Compact Runtimes",
    "subtitle": "Passive cooling envelopes and instruction-level power scheduling for fanless field servers in equatorial climates.",
    "excerpt": "Passive cooling envelopes and instruction-level power scheduling for fanless field servers in equatorial climates.",
    "category": "Technology",
    "badgeLabel": "COMPUTING",
    "date": "May 11, 2026",
    "readTime": "7 min read",
    "isPaid": false,
    "priceLabel": "Free",
    "priceAmount": "UGX 0",
    "imageUrl": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
    "imageAlt": "Passive heatsink fins on a compact field server",
    "imageCaption": "Passive heatsink fins on a compact field server",
    "author": {
      "name": "Grace Nakiyemba",
      "role": "Software Engineer & AI Builder"
    },
    "previewContentHtml": "\n      <p class=\"drop-cap\">Moving air with mechanical fans introduces dust ingress and bearing failure into remote telecom huts. <strong>Passive thermal budgeting</strong> treats heat dissipation as a first-class scheduler constraint.</p>\n    ",
    "fullContentHtml": "\n      <p class=\"drop-cap\">Moving air with mechanical fans introduces dust ingress and bearing failure into remote telecom huts. <strong>Passive thermal budgeting</strong> treats heat dissipation as a first-class scheduler constraint.</p>\n    ",
    "isDemo": true
  }
]
