import { MOCK_BLOGS } from "../src/data/mockBlogs";
import { isAdmin, requireAdmin } from "./lib/access";
import { v, ConvexError } from "convex/values";
import {
  env,
  internalMutation,
  mutation,
  query,
  type QueryCtx,
} from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import {
  blogCategoryValidator,
  blogStatusValidator,
  subscriptionModeValidator,
} from "./schema";

const priceValidator = v.object({
  amount: v.number(),
  currency: v.string(),
});

const coverImageDataValidator = v.object({
  alt: v.string(),
  caption: v.string(),
  fileName: v.optional(v.string()),
  fileSize: v.optional(v.number()),
  dimensions: v.optional(v.string()),
});

const authorValidator = v.object({
  id: v.string(),
  name: v.string(),
  role: v.string(),
});

const publicBlogItemValidator = v.object({
  isDemo: v.optional(v.boolean()),
  excerptOnly: v.optional(v.boolean()),
  _id: v.id("blogs"),
  _creationTime: v.number(),
  slug: v.string(),
  title: v.string(),
  subtitle: v.string(),
  excerpt: v.string(),
  category: blogCategoryValidator,
  tags: v.optional(v.array(v.string())),
  badgeLabel: v.string(),
  date: v.string(),
  readTime: v.string(),
  wordCount: v.number(),
  status: blogStatusValidator,
  subscriptionMode: subscriptionModeValidator,
  isPaid: v.boolean(),
  price: priceValidator,
  paymentCurrency: v.union(v.literal("ITX"), v.literal("UGX"), v.null()),
  priceLabel: v.string(),
  priceAmount: v.string(),
  coverImageStorageId: v.optional(v.id("_storage")),
  coverImageUrl: v.string(),
  coverImageData: coverImageDataValidator,
  imageUrl: v.string(),
  imageAlt: v.string(),
  imageCaption: v.string(),
  author: authorValidator,
  updatedAt: v.number(),
});

const blogDetailsResponseValidator = v.union(
  v.null(),
  publicBlogItemValidator.extend({
    authorizedHtml: v.string(),
    hasAccess: v.boolean(),
    fullContentHtmlForEdit: v.optional(v.string()),
  }),
);

const DEFAULT_AUTHOR = {
  id: "author-grace-nakiyemba",
  name: "Grace Nakiyemba",
  role: "Software Engineer & AI Builder",
} as const;

function formatCurrencyAmount(amount: number): string {
  return amount.toLocaleString("en-US");
}

function formatDateFromTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

async function resolveCoverImageUrl(
  ctx: QueryCtx,
  doc: Doc<"blogs">,
): Promise<string> {
  if (doc.coverImageStorageId) {
    const signedUrl = await ctx.storage.getUrl(doc.coverImageStorageId);
    if (signedUrl) return signedUrl;
  }
  return (
    doc.coverImageUrl ??
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85"
  );
}

async function toPublicBlogItem(ctx: QueryCtx, doc: Doc<"blogs">) {
  const resolvedImageUrl = await resolveCoverImageUrl(ctx, doc);
  const isPaid = doc.subscriptionMode === "paid";
  const paymentCurrency = env.IOTEC_PAY_ENABLED === "true" ? env.IOTEC_PAY_CURRENCY ?? null : null;
  const currency = paymentCurrency ?? (doc.price.currency || "UGX");
  const formattedPrice = `${currency} ${formatCurrencyAmount(doc.price.amount)}`;
  const priceLabel = isPaid ? `Paid · ${formattedPrice}` : "Free";
  const priceAmount = isPaid ? formattedPrice : "Free";
  const badgeLabel =
    doc.tags?.[0] ??
    (doc.category === "Architecture"
      ? "SYSTEMS & ARCHITECTURE"
      : "TECHNOLOGY & CRAFT");

  return {
    isDemo: doc.isDemo,
    excerptOnly: doc.excerptOnly,
    _id: doc._id,
    _creationTime: doc._creationTime,
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle,
    excerpt: doc.excerpt,
    category: doc.category,
    tags: doc.tags,
    badgeLabel,
    date: doc.displayDate ?? formatDateFromTimestamp(doc.updatedAt || doc._creationTime),
    readTime: doc.readTime,
    wordCount: doc.wordCount,
    status: doc.status,
    subscriptionMode: doc.subscriptionMode,
    isPaid,
    price: { ...doc.price, currency },
    paymentCurrency,
    priceLabel,
    priceAmount,
    coverImageStorageId: doc.coverImageStorageId,
    coverImageUrl: resolvedImageUrl,
    coverImageData: doc.coverImageData,
    imageUrl: resolvedImageUrl,
    imageAlt: doc.coverImageData.alt,
    imageCaption: doc.coverImageData.caption,
    author: !doc.author || doc.author.id === "author-anne-ssubbi" ? DEFAULT_AUTHOR : doc.author,
    updatedAt: doc.updatedAt,
  };
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&mdash;/gi, "—")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function buildPreviewHtml(fullHtml: string): string {
  const trimmed = fullHtml.trim();
  if (!trimmed) return "<p></p>";

  const blockMatches = trimmed.match(
    /<(p|blockquote|h2|h3|ul|ol|pre)[\s\S]*?<\/\1>/gi,
  );
  if (blockMatches && blockMatches.length > 0) {
    const previewBlocks = blockMatches.slice(0, 3);
    if (
      previewBlocks[0] &&
      previewBlocks[0].startsWith("<p>") &&
      !previewBlocks[0].includes("drop-cap")
    ) {
      previewBlocks[0] = previewBlocks[0].replace(
        "<p>",
        '<p class="drop-cap">',
      );
    }
    return previewBlocks.join("\n");
  }

  return `<p class="drop-cap">${stripHtmlTags(trimmed).slice(0, 420)}...</p>`;
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || `dispatch-${Date.now()}`;
}

export const listPublished = query({
  args: {
    category: v.optional(blogCategoryValidator),
  },
  returns: v.array(publicBlogItemValidator),
  handler: async (ctx, args) => {
    const docs = args.category
      ? await ctx.db
          .query("blogs")
          .withIndex("by_status_and_category", (q) =>
            q.eq("status", "published").eq("category", args.category!),
          )
          .order("desc")
          .take(50)
      : await ctx.db
          .query("blogs")
          .withIndex("by_status", (q) => q.eq("status", "published"))
          .order("desc")
          .take(50);

    return await Promise.all(docs.map((doc) => toPublicBlogItem(ctx, doc)));
  },
});

export const listAllForAdmin = query({
  args: {},
  returns: v.array(publicBlogItemValidator),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const docs = await ctx.db.query("blogs").order("desc").take(100);
    return await Promise.all(docs.map((doc) => toPublicBlogItem(ctx, doc)));
  },
});

/**
 * Reactive server-side search, multi/single filter, and paginated query for the Admin Blogs table.
 */
export const listAdminTable = query({
  args: {
    searchQuery: v.optional(v.string()),
    categories: v.optional(v.array(blogCategoryValidator)),
    subscriptionModes: v.optional(v.array(subscriptionModeValidator)),
    statuses: v.optional(v.array(blogStatusValidator)),
    page: v.optional(v.number()),
    pageSize: v.optional(v.number()),
  },
  returns: v.object({
    items: v.array(publicBlogItemValidator),
    totalFiltered: v.number(),
    page: v.number(),
    pageSize: v.number(),
    totalPages: v.number(),
    counts: v.object({
      published: v.number(),
      draft: v.number(),
      archived: v.number(),
      total: v.number(),
    }),
  }),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    if ((args.page !== undefined && (!Number.isInteger(args.page) || args.page < 1)) ||
        (args.pageSize !== undefined && (!Number.isInteger(args.pageSize) || args.pageSize < 1 || args.pageSize > 50))) {
      throw new ConvexError("Choose a valid page and page size between 1 and 50.");
    }
    const allDocs = await ctx.db.query("blogs").order("desc").take(200);

    let publishedCount = 0;
    let draftCount = 0;
    let archivedCount = 0;

    for (const doc of allDocs) {
      if (doc.status === "published") publishedCount += 1;
      else if (doc.status === "draft") draftCount += 1;
      else if (doc.status === "archived") archivedCount += 1;
    }

    const normalizedSearch = args.searchQuery?.trim().toLowerCase() ?? "";
    const categorySet =
      args.categories && args.categories.length > 0
        ? new Set(args.categories)
        : null;
    const subscriptionSet =
      args.subscriptionModes && args.subscriptionModes.length > 0
        ? new Set(args.subscriptionModes)
        : null;
    const statusSet =
      args.statuses && args.statuses.length > 0 ? new Set(args.statuses) : null;

    const filteredDocs = allDocs.filter((doc) => {
      if (categorySet && !categorySet.has(doc.category)) {
        return false;
      }
      if (subscriptionSet && !subscriptionSet.has(doc.subscriptionMode)) {
        return false;
      }
      if (statusSet && !statusSet.has(doc.status)) {
        return false;
      }
      if (normalizedSearch) {
        const inTitle = doc.title.toLowerCase().includes(normalizedSearch);
        const inSubtitle = doc.subtitle
          .toLowerCase()
          .includes(normalizedSearch);
        const inCategory = doc.category
          .toLowerCase()
          .includes(normalizedSearch);
        const inTags = (doc.tags ?? []).some((tag) =>
          tag.toLowerCase().includes(normalizedSearch),
        );
        if (!inTitle && !inSubtitle && !inCategory && !inTags) {
          return false;
        }
      }
      return true;
    });

    const pageSize = Math.max(1, Math.min(args.pageSize ?? 7, 50));
    const totalFiltered = filteredDocs.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    const requestedPage = Math.max(1, args.page ?? 1);
    const currentPage = Math.min(requestedPage, totalPages);

    const startIndex = (currentPage - 1) * pageSize;
    const pageDocs = filteredDocs.slice(startIndex, startIndex + pageSize);

    const items = await Promise.all(
      pageDocs.map((doc) => toPublicBlogItem(ctx, doc)),
    );

    return {
      items,
      totalFiltered,
      page: currentPage,
      pageSize,
      totalPages,
      counts: {
        published: publishedCount,
        draft: draftCount,
        archived: archivedCount,
        total: allDocs.length,
      },
    };
  },
});

export const getByIdOrSlug = query({
  args: {
    identifier: v.optional(v.string()),
    accessKey: v.optional(v.string()),
  },
  returns: blogDetailsResponseValidator,
  handler: async (ctx, args) => {
    let doc: Doc<"blogs"> | null = null;

    if (args.identifier) {
      const normalizedId = ctx.db.normalizeId("blogs", args.identifier);
      if (normalizedId) {
        doc = await ctx.db.get(normalizedId);
      }
      if (!doc) {
        doc = await ctx.db
          .query("blogs")
          .withIndex("by_slug", (q) => q.eq("slug", args.identifier!))
          .unique();
      }
    }

    if (!doc) return null;
    const admin = await isAdmin(ctx);
    if (doc.status !== "published" && !admin) return null;

    const baseItem = await toPublicBlogItem(ctx, doc);
    const isPaid = doc.subscriptionMode === "paid";
    const accessId = args.accessKey
      ? ctx.db.normalizeId("transactions", args.accessKey)
      : null;
    const access = accessId ? await ctx.db.get(accessId) : null;
    const identity = await ctx.auth.getUserIdentity();
    const canViewFull = admin || !isPaid ||
      (identity !== null && access?.payerTokenIdentifier === identity.tokenIdentifier &&
        access.blogId === doc._id &&
        access.transactionType === "subscription" &&
        access.status === "completed");

    return {
      ...baseItem,
      hasAccess: canViewFull,
      authorizedHtml: canViewFull ? doc.fullContentHtml : doc.previewContentHtml,
      fullContentHtmlForEdit: admin
        ? doc.fullContentHtml
        : undefined,
    };
  },
});

export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const saveBlog = mutation({
  args: {
    blogId: v.optional(v.id("blogs")),
    title: v.string(),
    subtitle: v.string(),
    category: blogCategoryValidator,
    tags: v.optional(v.array(v.string())),
    subscriptionMode: subscriptionModeValidator,
    price: priceValidator,
    status: blogStatusValidator,
    fullContentHtml: v.string(),
    coverImageStorageId: v.optional(v.id("_storage")),
    coverImageUrl: v.optional(v.string()),
    coverImageData: coverImageDataValidator,
    author: v.optional(authorValidator),
  },
  returns: v.object({
    blogId: v.id("blogs"),
    slug: v.string(),
    status: blogStatusValidator,
  }),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    if (args.coverImageStorageId) {
      const image = await ctx.db.system.get(args.coverImageStorageId);
      if (!image || image.size > 5 * 1024 * 1024 ||
          !["image/jpeg", "image/png", "image/webp"].includes(image.contentType ?? "")) {
        throw new ConvexError("Choose a JPEG, PNG or WebP image no larger than 5 MB.");
      }
    }
    if (args.coverImageUrl) {
      let url: URL;
      try { url = new URL(args.coverImageUrl); }
      catch { throw new ConvexError("Enter a valid cover image URL."); }
      if (!["https:", "http:"].includes(url.protocol)) throw new ConvexError("Cover images must use HTTP or HTTPS.");
    }
    const trimmedTitle = args.title.trim();
    const trimmedSubtitle = args.subtitle.trim();
    const plainBody = stripHtmlTags(args.fullContentHtml);

    if (!trimmedTitle || trimmedTitle.length > 100) {
      throw new ConvexError(
        "Blog title is required and must be at most 100 characters.",
      );
    }

    if (!trimmedSubtitle || trimmedSubtitle.length > 250) {
      throw new ConvexError(
        "Subtitle is required and must be at most 250 characters.",
      );
    }

    if (args.fullContentHtml.length > 500_000 || (args.tags?.length ?? 0) > 30) {
      throw new ConvexError("Article content or tags exceed the supported size.");
    }
    if (!Number.isFinite(args.price.amount) || args.price.amount < 0) {
      throw new ConvexError("Enter a valid article price.");
    }

    if (!plainBody) {
      throw new ConvexError("Manuscript & body text is required.");
    }

    const words = plainBody.split(/\s+/).filter(Boolean).length;
    const readMinutes = Math.max(1, Math.ceil(words / 200));
    const readTime = `${readMinutes} min read`;

    const isPaid = args.subscriptionMode === "paid";
    const normalizedPrice = {
      amount: isPaid ? Math.max(500, args.price.amount) : 0,
      currency: args.price.currency || "UGX",
    };

    const normalizedFullHtml =
      args.fullContentHtml.includes("drop-cap") ||
      !args.fullContentHtml.includes("<p>")
        ? args.fullContentHtml
        : args.fullContentHtml.replace("<p>", '<p class="drop-cap">');

    const previewContentHtml = buildPreviewHtml(normalizedFullHtml);
    const excerpt =
      trimmedSubtitle.length > 160
        ? `${trimmedSubtitle.slice(0, 157)}...`
        : trimmedSubtitle;

    const defaultTags =
      args.tags && args.tags.length > 0
        ? args.tags
        : [
            args.category === "Architecture"
              ? "SYSTEMS & ARCHITECTURE"
              : "TECHNOLOGY & CRAFT",
          ];

    if (args.blogId) {
      const existing = await ctx.db.get(args.blogId);
      if (!existing) {
        throw new ConvexError("Blog draft not found.");
      }


      const nextCoverStorageId =
        args.coverImageStorageId ?? existing.coverImageStorageId;
      const nextCoverImageUrl = args.coverImageUrl ?? existing.coverImageUrl;

      if (!nextCoverStorageId && !nextCoverImageUrl) {
        throw new ConvexError(
          args.status === "published"
            ? "A blog cannot be published without a cover image."
            : "A cover image is required to save the blog.",
        );
      }

      await ctx.db.patch(args.blogId, {
        title: trimmedTitle,
        subtitle: trimmedSubtitle,
        excerpt,
        previewContentHtml,
        fullContentHtml: normalizedFullHtml,
        category: args.category,
        tags: defaultTags,
        readTime,
        wordCount: words,
        status: args.status,
        subscriptionMode: args.subscriptionMode,
        price: normalizedPrice,
        coverImageStorageId: nextCoverStorageId,
        coverImageUrl: nextCoverImageUrl,
        coverImageData: {
          alt: args.coverImageData.alt.trim() || trimmedTitle,
          caption:
            args.coverImageData.caption.trim() ||
            `${trimmedTitle} — Archival Plate, The Tech Report`,
          fileName:
            args.coverImageData.fileName ?? existing.coverImageData.fileName,
          fileSize:
            args.coverImageData.fileSize ?? existing.coverImageData.fileSize,
          dimensions:
            args.coverImageData.dimensions ??
            existing.coverImageData.dimensions,
        },
        author: DEFAULT_AUTHOR,
        isDemo: false,
        excerptOnly: false,
        displayDate: undefined,
        updatedAt: Date.now(),
      });

      return {
        blogId: args.blogId,
        slug: existing.slug,
        status: args.status,
      };
    }

    if (!args.coverImageStorageId && !args.coverImageUrl) {
      throw new ConvexError(
        args.status === "published"
          ? "A blog cannot be published without a cover image."
          : "A cover image is required to save the blog.",
      );
    }

    const baseSlug = slugifyTitle(trimmedTitle);
    const existingWithSlug = await ctx.db
      .query("blogs")
      .withIndex("by_slug", (q) => q.eq("slug", baseSlug))
      .unique();
    const slug = existingWithSlug
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const blogId = await ctx.db.insert("blogs", {
      slug,
      title: trimmedTitle,
      subtitle: trimmedSubtitle,
      excerpt,
      previewContentHtml,
      fullContentHtml: normalizedFullHtml,
      category: args.category,
      tags: defaultTags,
      readTime,
      wordCount: words,
      status: args.status,
      subscriptionMode: args.subscriptionMode,
      price: normalizedPrice,
      coverImageStorageId: args.coverImageStorageId,
      coverImageUrl: args.coverImageUrl,
      coverImageData: {
        alt: args.coverImageData.alt.trim() || trimmedTitle,
        caption:
          args.coverImageData.caption.trim() ||
          `${trimmedTitle} — Archival Plate, The Tech Report`,
        fileName: args.coverImageData.fileName,
        fileSize: args.coverImageData.fileSize,
        dimensions: args.coverImageData.dimensions,
      },
      author: DEFAULT_AUTHOR,
      updatedAt: Date.now(),
    });

    return {
      blogId,
      slug,
      status: args.status,
    };
  },
});

/** Convert the preserved demo fixtures once; production pages use only Convex documents. */
function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function initialSeedBlogs() { return MOCK_BLOGS.map(blog => {
  const fullContentHtml = blog.body
    ? blog.body.sections.map(section => `<h2>${escapeHtml(section.heading)}</h2>` +
        section.paragraphs.map(text => `<p>${escapeHtml(text)}</p>`).join("\n")).join("\n")
    : blog.fullContentHtml;
  return {
    slug: blog.id, title: blog.title, subtitle: blog.subtitle, excerpt: blog.excerpt,
    category: blog.category, readTime: blog.readTime, tags: [blog.badgeLabel],
    status: "published" as const, subscriptionMode: blog.isPaid ? "paid" as const : "free" as const,
    price: { amount: blog.isPaid ? Number(blog.priceLabel.replace(/[^0-9]/g, "")) : 0, currency: "UGX" },
    coverImageUrl: blog.imageUrl, coverImageData: { alt: blog.imageAlt, caption: blog.imageCaption },
    author: DEFAULT_AUTHOR, isDemo: true, excerptOnly: !fullContentHtml.trim(), displayDate: blog.date,
    previewContentHtml: `<p>${escapeHtml(blog.excerpt)}</p>`,
    fullContentHtml: fullContentHtml || `<p>${escapeHtml(blog.excerpt)}</p>`,
    wordCount: stripHtmlTags(fullContentHtml || blog.excerpt).split(/\s+/).length,
    updatedAt: Date.now(),
  };
}); }

export const seedMockBlogsInternal = internalMutation({
  args: {},
  returns: v.object({
    insertedCount: v.number(),
    replacedCount: v.number(),
  }),
  handler: async (ctx) => {
    let insertedCount = 0;
    const replacedCount = 0;

    for (const item of initialSeedBlogs()) {
      const existing = await ctx.db
        .query("blogs")
        .withIndex("by_slug", (q) => q.eq("slug", item.slug))
        .unique();

      if (existing) {
        continue;
      } else {
        await ctx.db.insert("blogs", item);
        insertedCount += 1;
      }
    }

    return { insertedCount, replacedCount };
  },
});

export const ensureSeeded = internalMutation({
  args: {},
  returns: v.object({
    seeded: v.boolean(),
    insertedCount: v.number(),
  }),
  handler: async (ctx) => {
    const existingAny = await ctx.db.query("blogs").take(1);
    if (existingAny.length > 0) {
      return { seeded: false, insertedCount: 0 };
    }

    let insertedCount = 0;
    for (const item of initialSeedBlogs()) {
      await ctx.db.insert("blogs", item);
      insertedCount += 1;
    }

    return { seeded: true, insertedCount };
  },
});

/** Safe public capability check; returns no identity or role records. */
export const viewerAccess = query({
  args: {},
  returns: v.object({ admin: v.boolean(), payments: v.boolean() }),
  handler: async (ctx) => ({
    admin: await isAdmin(ctx),
    payments: env.IOTEC_PAY_ENABLED === "true" && (await ctx.auth.getUserIdentity())?.emailVerified === true,
  }),
});

/** Bootstrap only through the deployment owner's authenticated Convex tooling. */
export const grantAdminInternal = internalMutation({
  args: { tokenIdentifier: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await ctx.db.query("users")
      .withIndex("by_tokenIdentifier", q => q.eq("tokenIdentifier", args.tokenIdentifier)).unique();
    if (user) await ctx.db.patch(user._id, { role: "admin" });
    else await ctx.db.insert("users", { tokenIdentifier: args.tokenIdentifier, role: "admin" });
    return null;
  },
});
