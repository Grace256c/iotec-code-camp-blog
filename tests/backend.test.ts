import { beforeEach, describe, expect, it, vi } from 'vitest'
import { convexTest } from 'convex-test'
import schema from '../convex/schema'
import { api, internal } from '../convex/_generated/api'
import { MOCK_BLOGS } from '../src/data/mockBlogs'

const modules = import.meta.glob('../convex/**/*.ts')
const identity = { subject: 'grace', issuer: 'https://test.example', tokenIdentifier: 'test-admin', email: 'grace@example.test', emailVerified: true }
function setup() { return convexTest(schema, modules) }
async function admin(t: ReturnType<typeof setup>) {
  await t.run(ctx => ctx.db.insert('users', { tokenIdentifier: identity.tokenIdentifier, role: 'admin' }))
  return t.withIdentity(identity)
}
async function seed(t: ReturnType<typeof setup>) {
  await t.mutation(internal.blogs.ensureSeeded, {})
  return await t.query(api.blogs.listPublished, {})
}
beforeEach(() => { vi.stubEnv('IOTEC_PAY_ENABLED', 'false'); vi.stubEnv('IOTEC_PAY_CURRENCY', 'ITX') })

describe('integrated blogs and authorization', () => {
  it('preserves all original article slugs, structured demo and preview metadata', async () => {
    const t = setup(); await seed(t)
    for (const item of MOCK_BLOGS) {
      const blog = await t.query(api.blogs.getByIdOrSlug, { identifier: item.id })
      expect(blog?.title).toBe(item.title)
      expect(blog?.imageUrl).toBe(item.imageUrl)
      expect(blog?.excerpt).toBe(item.excerpt)
      expect(blog?.author.name).toBe('Grace Nakiyemba')
    }
    const demo = await t.query(api.blogs.getByIdOrSlug, { identifier: 'anatomy-of-resilient-distributed-systems' })
    expect(demo?.isDemo).toBe(true)
    expect(demo?.authorizedHtml).toContain('<h2>Start with a request that can fail</h2>')
    const preview = await t.query(api.blogs.getByIdOrSlug, { identifier: 'nordic-architectural-restraint-ui' })
    expect(preview?.excerptOnly).toBe(true)
  })
  it('returns null for missing, empty and invalid identifiers instead of a fallback blog', async () => {
    const t = setup(); await seed(t)
    for (const identifier of [undefined, '', 'missing-slug', 'invalid-id']) {
      expect(await t.query(api.blogs.getByIdOrSlug, { identifier })).toBeNull()
    }
  })
  it('finds the same blog by Convex id and existing slug', async () => {
    const t = setup(); const blogs = await seed(t)
    const blog = blogs[0]
    expect(await t.query(api.blogs.getByIdOrSlug, { identifier: blog._id })).toEqual(
      await t.query(api.blogs.getByIdOrSlug, { identifier: blog.slug }))
  })
  it('denies unauthenticated and non-admin readers access to private tables and uploads', async () => {
    const t = setup(); const reader = t.withIdentity({ ...identity, tokenIdentifier: 'reader' })
    for (const client of [t, reader]) {
      await expect(client.query(api.blogs.listAdminTable, {})).rejects.toThrow('Administrator access')
      await expect(client.query(api.blogs.listAllForAdmin, {})).rejects.toThrow('Administrator access')
      await expect(client.mutation(api.blogs.generateUploadUrl, {})).rejects.toThrow('Administrator access')
    }
    expect(await t.query(api.blogs.viewerAccess, {})).toEqual({ admin: false, payments: false })
  })
  it('hides drafts and editor content from the public but allows authorized admins', async () => {
    const t = setup(); const a = await admin(t); const blogs = await seed(t)
    const id = blogs[0]._id
    await t.run(ctx => ctx.db.patch(id, { status: 'draft' }))
    expect(await t.query(api.blogs.getByIdOrSlug, { identifier: id })).toBeNull()
    expect((await a.query(api.blogs.getByIdOrSlug, { identifier: id }))?.fullContentHtmlForEdit).toBeTruthy()
    expect((await a.query(api.blogs.listAdminTable, {})).items.some(b => b._id === id)).toBe(true)
  })
  it('never returns a paid body to an anonymous or wrong-identity access-key holder', async () => {
    const t = setup(); const blogs = await seed(t); const paid = blogs.find(b => b.isPaid)!
    const tx = await t.run(ctx => ctx.db.insert('transactions', { blogId: paid._id, amount: 9500,
      currency: 'ITX', payerEmail: 'reader@example.test', payerPhoneNumber: '0111777770',
      payerTokenIdentifier: 'paid-reader', status: 'completed', transactionType: 'subscription' }))
    for (const client of [t, t.withIdentity(identity)]) {
      const result = await client.query(api.blogs.getByIdOrSlug, { identifier: paid._id, accessKey: tx })
      expect(result?.hasAccess).toBe(false)
      expect(result?.fullContentHtmlForEdit).toBeUndefined()
      expect(result?.authorizedHtml).toBe(`<p>${paid.excerpt}</p>`)
    }
    const owner = t.withIdentity({ ...identity, tokenIdentifier: 'paid-reader' })
    expect((await owner.query(api.blogs.getByIdOrSlug, { identifier: paid._id, accessKey: tx }))?.hasAccess).toBe(true)
  })
  it('does not overwrite existing work when seeding again', async () => {
    const t = setup(); const blogs = await seed(t)
    await t.run(ctx => ctx.db.patch(blogs[0]._id, { title: 'My edited article' }))
    await t.mutation(internal.blogs.seedMockBlogsInternal, {})
    expect((await t.query(api.blogs.getByIdOrSlug, { identifier: blogs[0]._id }))?.title).toBe('My edited article')
  })
  it('keeps payments disabled without making a provider request', async () => {
    const t = setup(); const blogs = await seed(t)
    const network = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Unexpected external request'))
    try {
      await expect(t.action(api.iotecPay.iotecPayActions.initiateCollection, {
        blogId: blogs[0]._id, email: 'reader@example.test', phoneNumber: '0111777770',
      })).rejects.toThrow('Payments are not available')
      expect(network).not.toHaveBeenCalled()
    } finally { network.mockRestore() }
  })
  it('requires verified identity before restoring paid access', async () => {
    vi.stubEnv('IOTEC_PAY_ENABLED', 'true')
    const t = setup(); const blogs = await seed(t)
    await expect(t.action(api.iotecPay.iotecPayActions.restoreAccess, { blogId: blogs[0]._id, email: 'other@example.test' })).rejects.toThrow('Sign in')
    const reader = t.withIdentity(identity)
    await expect(reader.action(api.iotecPay.iotecPayActions.restoreAccess, { blogId: blogs[0]._id, email: 'other@example.test' })).rejects.toThrow('verified email')
  })
})

describe('editor validation', () => {
  const draft = { title: 'A practical test article', subtitle: 'A clear example of a saved blog draft.',
    category: 'Technology' as const, subscriptionMode: 'free' as const,
    price: { amount: 0, currency: 'UGX' }, status: 'draft' as const,
    fullContentHtml: '<h2>Introduction</h2><p>Original test content.</p>',
    coverImageUrl: 'https://example.test/cover.jpg', coverImageData: { alt: 'Test cover', caption: '' } }
  it('rejects anonymous writes and saves and edits an authorized administrator draft', async () => {
    const t = setup()
    await expect(t.mutation(api.blogs.saveBlog, draft)).rejects.toThrow('Administrator access')
    const a = await admin(t)
    const saved = await a.mutation(api.blogs.saveBlog, draft)
    expect(await t.query(api.blogs.getByIdOrSlug, { identifier: saved.blogId })).toBeNull()
    await a.mutation(api.blogs.saveBlog, { ...draft, blogId: saved.blogId, status: 'published', title: 'An updated article' })
    const published = await t.query(api.blogs.getByIdOrSlug, { identifier: saved.blogId })
    expect(published?.title).toBe('An updated article')
    expect(published?.author.name).toBe('Grace Nakiyemba')
    expect(published?.hasAccess).toBe(true)
    expect(published?.fullContentHtmlForEdit).toBeUndefined()
  })
  it('rejects unsafe image URLs and invalid prices on the server', async () => {
    const t = setup(); const a = await admin(t)
    await expect(a.mutation(api.blogs.saveBlog, { ...draft, coverImageUrl: 'javascript:alert(1)' })).rejects.toThrow('HTTP')
    await expect(a.mutation(api.blogs.saveBlog, { ...draft, price: { amount: -1, currency: 'UGX' } })).rejects.toThrow('price')
  })
  it('validates admin pagination rather than accepting fractional or zero page sizes', async () => {
    const t = setup(); const a = await admin(t)
    await expect(a.query(api.blogs.listAdminTable, { page: 1.5 })).rejects.toThrow('valid page')
    await expect(a.query(api.blogs.listAdminTable, { pageSize: 0 })).rejects.toThrow('valid page')
  })
})

describe('payment ownership and confirmation', () => {
  it('blocks another identity from reading or restoring a completed payment', async () => {
    vi.stubEnv('IOTEC_PAY_ENABLED', 'true')
    const t = setup(); const blogs = await seed(t); const paid = blogs.find(b => b.isPaid)!
    const tx = await t.run(ctx => ctx.db.insert('transactions', {
      blogId: paid._id, amount: 9500, currency: 'ITX', payerEmail: identity.email,
      payerPhoneNumber: '0111777770', payerTokenIdentifier: identity.tokenIdentifier,
      status: 'completed', transactionType: 'subscription',
    }))
    const owner = t.withIdentity(identity)
    const other = t.withIdentity({ ...identity, tokenIdentifier: 'other' })
    await expect(other.action(api.iotecPay.iotecPayActions.checkCollectionStatus, { transactionId: tx })).rejects.toThrow('not found')
    expect(await other.action(api.iotecPay.iotecPayActions.restoreAccess, { blogId: paid._id, email: identity.email })).toBeNull()
    expect(await owner.action(api.iotecPay.iotecPayActions.restoreAccess, { blogId: paid._id, email: identity.email })).toBe(tx)
  })
  it('rejects a mismatched provider amount before granting access', async () => {
    vi.stubEnv('IOTEC_PAY_ENABLED', 'true')
    vi.stubEnv('IOTEC_PAY_BASE_URL', 'https://pay.example.test')
    vi.stubEnv('IOTEC_PAY_WALLET_ID', 'wallet-test')
    vi.stubEnv('IOTEC_AUTH_ISSUER', 'https://auth.example.test')
    vi.stubEnv('IOTEC_AUTH_CLIENT_ID', 'test-client')
    vi.stubEnv('IOTEC_AUTH_CLIENT_SECRET', 'fake-test-secret')
    const t = setup(); const blogs = await seed(t); const paid = blogs.find(b => b.isPaid)!
    const tx = await t.run(ctx => ctx.db.insert('transactions', {
      blogId: paid._id, amount: 9500, currency: 'ITX', payerEmail: identity.email,
      payerPhoneNumber: '0111777770', payerTokenIdentifier: identity.tokenIdentifier,
      status: 'processing', transactionType: 'subscription',
    }))
    const network = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
      if (String(url).includes('/token')) return Response.json({ access_token: 'offline-token', expires_in: 300, token_type: 'Bearer' })
      return Response.json({ id: 'collection-test', externalId: tx, amount: 1, currency: 'ITX', walletId: 'wallet-test', status: 'Success' })
    })
    try {
      await expect(t.withIdentity(identity).action(api.iotecPay.iotecPayActions.checkCollectionStatus, { transactionId: tx })).rejects.toThrow('mismatched')
      expect((await t.query(api.blogs.getByIdOrSlug, { identifier: paid._id }))?.hasAccess).toBe(false)
    } finally { network.mockRestore() }
  })
})
