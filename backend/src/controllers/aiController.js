
import { generateProductDescription } from "../services/aiService.js";

export const createProductDescription = async (req, res, next) => {
  try {
    const { name, category, brand, features, targetAudience } = req.body;

    if (!name?.trim() || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Product name and category are required.",
      });
    }

    const description = await generateProductDescription({
      name,
      category,
      brand,
      features,
      targetAudience,
    });

    return res.status(200).json({
      success: true,
      data: { description },
    });
  } catch (error) {
    next(error);
  }
};
