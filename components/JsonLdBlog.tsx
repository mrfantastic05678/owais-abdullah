"use client";

import { JsonLd } from "@/components/JsonLd";
import { Post } from "@/types/post";
import { urlFor } from "@/sanity/lib/image";

interface JsonLdBlogProps {
  blog: Post;
  slug: string;
}

const JsonLdBlog: React.FC<JsonLdBlogProps> = ({ blog, slug }) => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    image: urlFor(blog.mainImage).url(),
    author: {
      "@type": "Person",
      "@id": "https://owaisabdullah.dev/#person",
      name: blog.author?.name || "Owais Abdullah",
      url: "https://owaisabdullah.dev",
    },
    publisher: {
      "@type": "Organization",
      "@id": "https://owaisabdullah.dev/#organization",
      name: "Owais Abdullah",
      url: "https://owaisabdullah.dev",
      logo: {
        "@type": "ImageObject",
        url: "https://owaisabdullah.dev/assets/owais-abdullah-og.jpg",
      },
    },
    datePublished: blog._createdAt,
    dateModified: blog._updatedAt || blog._createdAt,
    description: blog.summary,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://owaisabdullah.dev/blog/${slug}`,
    },
  };

  return (
    <JsonLd data={jsonLd} />
  );
};

export default JsonLdBlog;
