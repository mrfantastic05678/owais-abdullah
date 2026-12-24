// app/stack/[slug]/page.tsx
import { JsonLd } from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, metaDescription, pageTitle } from "@/lib/seo";
import { client } from '@/sanity/lib/client'
import { toolReviewBySlugQuery, allToolSlugsQuery } from '@/lib/sanity/queries'
import { ToolReview } from '@/types/stack'
import { PortableText } from '@portabletext/react'
import { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ slug: string }>
}

// Generate static params for all tools
export async function generateStaticParams() {
  const slugs = await client.fetch(allToolSlugsQuery)
  return slugs.map((slug: string) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const tool: ToolReview = await client.fetch(toolReviewBySlugQuery, {
    slug,
  })

  if (!tool) return {}

  const title = pageTitle(`${tool.name} Review: Why I Use It in Production`, `${tool.name} Review`)
  const description = metaDescription(tool.useCase)

  return {
    title,
    description,
    openGraph: {
      title: `${tool.name}: ${tool.stackLayer}`,
      description: tool.tagline,
      type: 'article',
      url: `https://owaisabdullah.dev/stack/${tool.slug.current}`,
      siteName: 'Owais Abdullah',
      locale: 'en_US',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${tool.name}: ${tool.stackLayer}`,
      description: tool.tagline,
    },
    alternates: {
      canonical: `https://owaisabdullah.dev/stack/${tool.slug.current}`,
    },
  }
}

export default async function ToolReviewPage({ params }: Props) {
  const { slug } = await params
  const tool: ToolReview = await client.fetch(toolReviewBySlugQuery, {
    slug,
  })

  if (!tool) return notFound()

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Review',
    name: `${tool.name} Review`,
    reviewBody: tool.useCase,
    author: {
      '@type': 'Person',
      '@id': 'https://owaisabdullah.dev/#person',
      name: 'Owais Abdullah',
      url: 'https://owaisabdullah.dev',
    },
    itemReviewed: {
      '@type': 'SoftwareApplication',
      name: tool.name,
      applicationCategory: tool.stackLayer,
      url: tool.websiteUrl,
      ...(tool.githubUrl && { codeRepository: tool.githubUrl }),
      ...(tool.docsUrl && { documentation: tool.docsUrl }),
    },
    reviewRating: {
      '@type': 'Rating',
      ratingValue: tool.myRating,
      bestRating: 5,
      worstRating: 1,
    },
    publisher: {
      '@type': 'Organization',
      '@id': 'https://owaisabdullah.dev/#organization',
      name: 'Owais Abdullah',
      url: 'https://owaisabdullah.dev',
    },
  }

  // Breadcrumb JSON-LD
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://owaisabdullah.dev',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'The Agent Stack',
        item: 'https://owaisabdullah.dev/stack',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: tool.name,
        item: `https://owaisabdullah.dev/stack/${tool.slug.current}`,
      },
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <div className="max-w-3xl mx-auto px-6 pt-6 pb-20 md:pt-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground mb-8" aria-label="Breadcrumb">
          <Link href="/stack" className="hover:text-foreground transition">
            The Agent Stack
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground font-medium">{tool.name}</span>
        </nav>

        {/* Header */}
        <header className="mb-12">
          <div className="flex items-start gap-5 mb-6">
            {tool.logo?.asset?.url && (
              <Image
                src={tool.logo.asset.url}
                alt={`${tool.name} logo`}
                width={64}
                height={64}
                className="rounded-xl border border-border bg-card p-1"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold mb-2 text-foreground">{tool.name}</h1>
              <p className="text-muted-foreground">{tool.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-sm">
            <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground border border-border text-xs font-medium">
              {tool.stackLayer}
            </span>
            <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground border border-border text-xs font-medium">
              Rating: {tool.myRating}/5
            </span>
            {tool.projectsUsingIt?.map((project) => (
              <span
                key={project}
                className="px-3 py-1 rounded-full bg-accent-soft text-accent-text border border-accent/25 text-xs font-medium"
              >
                {project}
              </span>
            ))}
          </div>
        </header>

        {/* Review Body */}
        <article className="space-y-10">
          {/* Why I Use It */}
          <section className="p-6 rounded-2xl border border-border bg-card shadow-sm">
            <h2 className="text-lg font-semibold mb-3 text-foreground">
              Why I Use It
            </h2>
            <p className="text-muted-foreground leading-relaxed">{tool.useCase}</p>
          </section>

          {/* Client Fit */}
          {tool.clientFit && (
            <section className="p-6 rounded-2xl border border-accent/25 bg-accent-soft shadow-sm">
              <h2 className="text-lg font-semibold mb-3 text-accent-text">
                When I Recommend It To A Client
              </h2>
              <p className="text-muted-foreground leading-relaxed">{tool.clientFit}</p>
            </section>
          )}

          {/* Full Review */}
          {tool.body && tool.body.length > 0 && (
            <section className="p-6 rounded-2xl border border-border bg-card shadow-sm">
              <h2 className="text-lg font-semibold mb-3 text-foreground">
                Full Review
              </h2>
              <div className="prose dark:prose-invert max-w-none">
                <PortableText value={tool.body} />
              </div>
            </section>
          )}

          {/* Links */}
          <section className="flex flex-wrap gap-4 pt-2">
            <a
              href={tool.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-accent-foreground font-medium transition shadow-sm"
            >
              <span>Visit Website</span>
            </a>
            {tool.githubUrl && (
              <a
                href={tool.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground transition"
              >
                <span>GitHub</span>
              </a>
            )}
            {tool.docsUrl && (
              <a
                href={tool.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground transition"
              >
                <span>Documentation</span>
              </a>
            )}
          </section>
        </article>

        {/* Bottom CTA */}
        <section className="mt-16 pt-10 border-t border-border/60">
          <p className="text-muted-foreground mb-4">
            Need help integrating {tool.name} into your agent system?
          </p>
          <Link
            href="/contact"
            className="group inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-accent-foreground rounded-xl font-medium transition shadow-md"
          >
            <span>Let&apos;s Talk</span>
          </Link>
        </section>

        {/* Additional Technical Details Card */}
        <section className="mt-16 pt-10 border-t border-border/60">
          <h2 className="text-lg font-semibold mb-4 text-foreground">
            Technical Details
          </h2>
          <div className="p-6 rounded-2xl border border-border bg-card shadow-sm">
            <dl className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted-foreground text-sm">Category</dt>
                <dd className="text-foreground font-medium mt-0.5">{tool.stackLayer}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-sm">Rating</dt>
                <dd className="text-foreground font-medium mt-0.5">{tool.myRating}/5</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-sm">Last Updated</dt>
                <dd className="text-foreground font-medium mt-0.5">
                  {new Date(tool.dateAdded).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </dd>
              </div>
              {tool.projectsUsingIt && tool.projectsUsingIt.length > 0 && (
                <div>
                  <dt className="text-muted-foreground text-sm">Used In</dt>
                  <dd className="text-foreground font-medium mt-0.5">
                    {tool.projectsUsingIt.join(', ')}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </section>
      </div>
    </>
  )
}
