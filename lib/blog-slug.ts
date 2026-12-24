import { z } from "zod";

/** A post slug as it appears in a URL. Keeps junk rows out of the metrics table. */
export const BlogSlugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[\p{L}\p{N}][\p{L}\p{N}\-_.]*$/u);
