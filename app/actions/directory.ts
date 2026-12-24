"use server";

import { db } from "@/lib/db";
import * as schema from "@/schema/directory";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { toPublicHttpUrl } from "@/lib/safe-url";
import { isValidEditToken } from "@/lib/directory/edit-token";
import { PENDING_TIER } from "@/lib/directory/public-store";

export interface ActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

const SUBMISSIONS_PER_HOUR = 5;
const EDITS_PER_HOUR = 30;
const HOUR_MS = 60 * 60_000;
const MAX_FIELD_LENGTH = 200;
const MAX_TEXT_LENGTH = 2_000;

const TOO_MANY: ActionResult = {
  success: false,
  error: "Too many requests from your connection. Please try again in an hour.",
};

async function isOverLimit(action: string, max: number): Promise<boolean> {
  return checkRateLimit(`${action}:${getClientIp(await headers())}`, max, HOUR_MS);
}

/** Trimmed form value, cut to a sane length so nobody can store megabytes. */
function field(formData: FormData, name: string, maxLength = MAX_FIELD_LENGTH): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/&/g, "-and-") // Replace & with 'and'
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars
    .replace(/\-\-+/g, "-"); // Replace multiple - with single -
}

export async function submitClaimAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    if (await isOverLimit("store-claim", SUBMISSIONS_PER_HOUR)) return TOO_MANY;

    const storeIdentifier = field(formData, "storeId") || field(formData, "storeSlug");
    const claimantName = field(formData, "claimantName");
    const claimantEmail = field(formData, "claimantEmail");
    const claimantWhatsapp = field(formData, "claimantWhatsapp", 40);
    const claimantRole = field(formData, "claimantRole") || "Owner";
    const message = field(formData, "message", MAX_TEXT_LENGTH);

    if (!storeIdentifier || !claimantName || !claimantEmail || !claimantWhatsapp) {
      return {
        success: false,
        error: "Please fill in all required fields (Store, Name, Email, WhatsApp).",
      };
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(claimantEmail)) {
      return {
        success: false,
        error: "Please provide a valid email address.",
      };
    }

    // Validate Pakistani WhatsApp (+92)
    const cleanWhatsapp = claimantWhatsapp.replace(/[\s\-]/g, "");
    if (!cleanWhatsapp.startsWith("+92") || cleanWhatsapp.length < 12) {
      return {
        success: false,
        error: "WhatsApp number must start with +92 (e.g., +92 300 1234567).",
      };
    }

    if (!db) return { success: false, error: "Claims are unavailable right now. Please try again later." };

    // The form sends either the numeric id or the slug. Both go through the same checks.
    const isNumericId = /^\d+$/.test(storeIdentifier);
    const [store] = await db
      .select({ id: schema.directoryStores.id, isClaimed: schema.directoryStores.isClaimed })
      .from(schema.directoryStores)
      .where(
        isNumericId
          ? eq(schema.directoryStores.id, Number(storeIdentifier))
          : eq(schema.directoryStores.slug, storeIdentifier)
      )
      .limit(1);

    if (!store) {
      return { success: false, error: "Selected store could not be found." };
    }
    if (store.isClaimed) {
      return { success: false, error: "This store has already been verified and claimed." };
    }

    await db.insert(schema.directoryClaims).values({
      storeId: store.id,
      claimantName,
      claimantEmail,
      claimantWhatsapp,
      claimantRole,
      message,
      status: "pending",
    });

    revalidatePath("/stores");
    return {
      success: true,
      message: "Thanks! We'll verify your claim within 24 hours and send you a WhatsApp message.",
    };
  } catch (error) {
    console.error("Error submitting claim:", error);
    return {
      success: false,
      error: "Failed to submit claim. Please try again later.",
    };
  }
}

export async function submitStoreAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    if (await isOverLimit("store-submit", SUBMISSIONS_PER_HOUR)) return TOO_MANY;

    const storeName = field(formData, "storeName");
    const websiteInput = field(formData, "websiteUrl", 500);
    const category = field(formData, "category", 100);
    const city = field(formData, "city", 100);
    const platform = field(formData, "platform", 50) || "Shopify";
    const claimantName = field(formData, "claimantName");
    const claimantEmail = field(formData, "claimantEmail");
    const claimantWhatsapp = field(formData, "claimantWhatsapp", 40);
    const instagramInput = field(formData, "instagramUrl", 500);
    const description = field(formData, "description", MAX_TEXT_LENGTH);
    const notes = field(formData, "notes", MAX_TEXT_LENGTH);

    if (!storeName || !websiteInput || !category || !city || !claimantName || !claimantEmail || !claimantWhatsapp) {
      return {
        success: false,
        error: "Please fill in all mandatory fields.",
      };
    }

    const websiteUrl = toPublicHttpUrl(websiteInput);
    if (!websiteUrl) {
      return { success: false, error: "Please enter a valid website URL (including https://)." };
    }
    const instagramUrl = instagramInput ? toPublicHttpUrl(instagramInput) : null;
    if (instagramInput && !instagramUrl) {
      return { success: false, error: "Please enter the full Instagram link (including https://)." };
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(claimantEmail)) {
      return {
        success: false,
        error: "Please provide a valid email address.",
      };
    }

    // Validate Pakistani WhatsApp (+92)
    const cleanWhatsapp = claimantWhatsapp.replace(/[\s\-]/g, "");
    if (!cleanWhatsapp.startsWith("+92") || cleanWhatsapp.length < 12) {
      return {
        success: false,
        error: "WhatsApp number must start with +92 (e.g., +92 300 1234567).",
      };
    }

    const slug = slugify(storeName);
    if (!slug) {
      return { success: false, error: "Please use letters or numbers in the store name." };
    }

    if (db) {
      // Check if store slug already exists
      const [existing] = await db
        .select({ id: schema.directoryStores.id })
        .from(schema.directoryStores)
        .where(eq(schema.directoryStores.slug, slug))
        .limit(1);

      if (existing) {
        return {
          success: false,
          error: "A store with this name or slug is already listed in the directory.",
        };
      }

      await db.insert(schema.directoryStores).values({
        name: storeName,
        slug,
        website: websiteUrl,
        category,
        city,
        platform,
        description: description || `${storeName} is an emerging Pakistani e-commerce store offering quality ${category.toLowerCase()} products based out of ${city}.`,
        isClaimed: false,
        tier: PENDING_TIER,
        apiScore: 60,
        platformDetected: platform,
        ownerName: claimantName,
        ownerEmail: claimantEmail,
        ownerWhatsapp: claimantWhatsapp,
        instagramUrl,
        notes: notes ? `Submission Notes: ${notes}` : null,
      });
    } else {
      return { success: false, error: "Submissions are unavailable right now. Please try again later." };
    }

    revalidatePath("/stores");
    return {
      success: true,
      message: "Thanks! We'll review your store within 48 hours and list it once verified.",
    };
  } catch (error) {
    console.error("Error submitting store:", error);
    return {
      success: false,
      error: "Failed to submit store. Please try again later.",
    };
  }
}

export async function updateStoreAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    if (await isOverLimit("store-edit", EDITS_PER_HOUR)) return TOO_MANY;

    const slug = (formData.get("slug") as string)?.trim();
    const token = (formData.get("token") as string)?.trim();
    const website = (formData.get("website") as string)?.trim();
    const logoUrl = (formData.get("logoUrl") as string)?.trim() || null;
    const productCountStr = (formData.get("productCount") as string)?.trim();
    const instagramUrl = (formData.get("instagramUrl") as string)?.trim() || null;
    const facebookUrl = (formData.get("facebookUrl") as string)?.trim() || null;
    const tiktokUrl = (formData.get("tiktokUrl") as string)?.trim() || null;
    const youtubeUrl = (formData.get("youtubeUrl") as string)?.trim() || null;
    const linkedinUrl = (formData.get("linkedinUrl") as string)?.trim() || null;
    const twitterUrl = (formData.get("twitterUrl") as string)?.trim() || null;
    const themeColor = (formData.get("themeColor") as string)?.trim() || "#3D7BFF";
    const bannerPattern = (formData.get("bannerPattern") as string)?.trim() || "gradient";
    const coverUrl = (formData.get("coverUrl") as string)?.trim() || null;
    const coverMobileUrl = (formData.get("coverMobileUrl") as string)?.trim() || null;
    const tagline = (formData.get("tagline") as string)?.trim() || null;
    const highlightsRaw = (formData.get("highlights") as string)?.trim() || "";
    const highlights = highlightsRaw
      ? highlightsRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const description = (formData.get("description") as string)?.trim();

    if (!slug || !token || !website || !description) {
      return {
        success: false,
        error: "Please fill in all required fields (Website, Description, and Owner Token).",
      };
    }

    // Every link is shown publicly, so each one must be a normal public web address.
    const links = { website, logoUrl, coverUrl, coverMobileUrl, instagramUrl, facebookUrl, tiktokUrl, youtubeUrl, linkedinUrl, twitterUrl };
    const linkLabels: Record<keyof typeof links, string> = {
      website: "website",
      logoUrl: "logo image",
      coverUrl: "desktop cover image",
      coverMobileUrl: "mobile cover image",
      instagramUrl: "Instagram",
      facebookUrl: "Facebook",
      tiktokUrl: "TikTok",
      youtubeUrl: "YouTube",
      linkedinUrl: "LinkedIn",
      twitterUrl: "X (Twitter)",
    };
    for (const key of Object.keys(links) as (keyof typeof links)[]) {
      if (links[key] && !toPublicHttpUrl(links[key])) {
        return {
          success: false,
          error: `Please enter a valid public link for your ${linkLabels[key]} (e.g. https://yourstore.pk).`,
        };
      }
    }
    if (description.length > MAX_TEXT_LENGTH) {
      return { success: false, error: `Please keep the description under ${MAX_TEXT_LENGTH} characters.` };
    }

    const productCount = productCountStr ? parseInt(productCountStr, 10) : null;

    if (db) {
      const [store] = await db
        .select()
        .from(schema.directoryStores)
        .where(eq(schema.directoryStores.slug, slug))
        .limit(1);

      if (!store) {
        return {
          success: false,
          error: "Store not found.",
        };
      }

      // Check token match
      if (!isValidEditToken(store.slug, store.editToken, token)) {
        return {
          success: false,
          error: "Unauthorized: Invalid or missing owner verification token.",
        };
      }

      await db
        .update(schema.directoryStores)
        .set({
          website,
          logoUrl,
          productCount: !isNaN(Number(productCount)) ? productCount : store.productCount,
          instagramUrl,
          facebookUrl,
          tiktokUrl,
          youtubeUrl,
          linkedinUrl,
          twitterUrl,
          themeColor,
          bannerPattern,
          coverUrl,
          coverMobileUrl,
          tagline,
          highlights,
          description,
          updatedAt: new Date(),
        })
        .where(eq(schema.directoryStores.slug, slug));
    }

    revalidatePath(`/stores/${slug}`);
    revalidatePath("/stores");

    return {
      success: true,
      message: "Store profile updated successfully!",
    };
  } catch (error) {
    console.error("Error updating store:", error);
    return {
      success: false,
      error: "Failed to update store profile.",
    };
  }
}
