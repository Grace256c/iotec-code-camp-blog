import React, { useMemo, useState } from 'react'
import { useQuery } from 'convex/react'
import { ArrowLeft, FileEdit, Loader2 } from 'lucide-react'
import { api } from '../../convex/_generated/api'
import {BlogContent, BlogHeader, BlogPaywallDialog} from "@/components/blog"
import { Button } from '@/components/ui/button'
import { useLocation, useNavigate } from '@/navigation/router-context'
import { PATHS } from '@/navigation/paths'

export function BlogDetailsPage(): React.JSX.Element {
  const navigate = useNavigate()
  const { search } = useLocation()
  const [accessKeys, setAccessKeys] = useState<Record<string, string>>({})

  const { requestedId, cameFromCreate } = useMemo(() => {
    const params = new URLSearchParams(search)
    return {
      requestedId: params.get('id'),
      cameFromCreate: params.get('from') === 'create',
    }
  }, [search])

  const currentIdentifier = requestedId?.trim() ? requestedId : null
  let storedAccessKey: string | undefined;
  try {
    storedAccessKey = currentIdentifier ? window.localStorage.getItem(`blog-access:${currentIdentifier}`) ?? undefined : undefined
  } catch { /* Storage may be unavailable in private browser contexts. */ }
  const accessKey = currentIdentifier ? accessKeys[currentIdentifier] ?? storedAccessKey : undefined
  const blog = useQuery(api.blogs.getByIdOrSlug,
    currentIdentifier ? { identifier: currentIdentifier, accessKey } : 'skip')
  const viewer = useQuery(api.blogs.viewerAccess)

  if (!currentIdentifier) {
    return <div className="py-16"><h1 className="font-serif text-3xl">Blog Details</h1>
      <p className="mt-3 text-sm text-muted-foreground">No blog selected. Choose a blog from the landing page.</p>
      <Button className="mt-5" variant="outline" onClick={() => navigate(PATHS.LANDING)}>Back to blogs</Button>
    </div>
  }

  if (blog === undefined) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center py-24 text-xs text-muted-foreground">
        <Loader2 aria-hidden="true" className="mr-2 size-4 animate-spin text-primary" />
        <span>Loading blog&hellip;</span>
      </div>
    )
  }

  if (blog === null) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center py-24">
        <h1 className="font-serif text-xl text-foreground">Blog not found.</h1>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate(PATHS.LANDING)}
          className="mt-4"
        >
          Back to Landing
        </Button>
      </div>
    )
  }

  const isUnlocked = blog.hasAccess
  const isLocked = blog.isPaid && !isUnlocked

  const handleUnlockCurrentBlog = (key: string): void => {
    const identifier = requestedId ?? blog._id
    try { window.localStorage.setItem(`blog-access:${identifier}`, key) } catch { /* Keep access in memory. */ }
    setAccessKeys((prev) => ({ ...prev, [identifier]: key }))
  }


  return (
    <article className="mx-auto flex w-full max-w-2xl flex-1 flex-col py-8 sm:py-12">
      {/* Top Navigation & Context Actions */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(PATHS.LANDING)}
            className="bg-white px-3.5 py-1.5 text-xs font-medium shadow-2xs"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-3.5 text-muted-foreground"
            />
            <span>Back to Landing</span>
          </Button>

          {cameFromCreate && viewer?.admin && (
            <Button
              type="button"
              size="sm"
              onClick={() =>
                navigate(PATHS.ADMIN_CREATE_BLOG, {
                  search: `?editId=${blog._id}`,
                })
              }
              className="gap-1.5 bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-2xs"
            >
              <FileEdit aria-hidden="true" className="size-3.5" />
              <span>Back to Edit</span>
            </Button>
          )}
        </div>


      </div>

      {/* 1. Article Header (Badges, Read Time, Date, Title, Subtitle, Featured Image, Author) */}
      <BlogHeader blog={blog} isUnlocked={isUnlocked} />

      {/* 2. Rich-Text Article Content (Strictly preview-only HTML from Convex when locked) */}
      {blog.excerptOnly && <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-primary">Article preview</p>}
      <BlogContent html={blog.authorizedHtml} isLocked={isLocked} />
      {blog.excerptOnly && <p className="mt-8 border-t border-border pt-5 text-sm text-muted-foreground">Only an excerpt is available for this post. The full article is not available yet.</p>}

      {isLocked && !viewer?.payments && <p className="mt-8 rounded-xl border border-border bg-card p-5 text-sm leading-7 text-muted-foreground">This article requires subscriber access. Checkout is not available until secure sign-in and payments are configured.</p>}

      {/* 3. Paywall Dialog (Displayed when blog is paid and not unlocked) */}
      {isLocked && viewer?.payments && (
        <BlogPaywallDialog
          blogId={blog._id}
          priceAmount={blog.priceAmount}
          paymentCurrency={blog.paymentCurrency}
          onUnlock={handleUnlockCurrentBlog}
        />
      )}
    </article>
  )
}
