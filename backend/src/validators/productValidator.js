
import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),

  description: z.string().trim().min(5).max(2000),

  price: z.number().nonnegative(),

  category: z.string().trim().min(2),

  brand: z.string().trim().optional(),

  image: z.string().trim().optional(),

  imageAttribution: z.object({
  photographer: z.string().optional(),
  license: z.string().optional(),
  licenseUrl: z.string().optional(),
  sourceUrl: z.string().optional()
}).optional(),

  stock: z.number().int().nonnegative().optional(),

  rating: z.number().min(0).max(5).optional(),

  isActive: z.boolean().optional()
});

export const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided"
  });
