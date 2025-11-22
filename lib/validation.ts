// lib/validation.ts
import { z } from 'zod';

// Rule: Codes follow [A-Za-z0-9]{6,8}.
const codeRegex = new RegExp('^[A-Za-z0-9]{6,8}$');

// Schema for link creation input
export const createLinkSchema = z.object({
  targetUrl: z.string().url("Must be a valid URL starting with http:// or https://"),
  shortCode: z.string()
    .optional()
    .or(z.literal(''))
    .refine((code) => !code || codeRegex.test(code), {
      message: "Short code must be 6-8 alphanumeric characters (A-Z, a-z, 0-9)."
    })
});

// Schema for a code parameter (used for GET/DELETE)
export const codeParamSchema = z.string().regex(codeRegex, "Invalid short code format.");