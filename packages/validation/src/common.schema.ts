/**
 * Common Zod validation schemas (pagination, Indian phone/pincode, coordinates).
 * TODO: Add reusable Zod primitives for phone (+91), pincode (6 digits), and pagination.
 */
import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

