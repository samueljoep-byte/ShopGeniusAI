import Product from "../models/Product.js";
import { generateShoppingResponse } from "../services/aiService.js";

export const chatWithAI = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message.",
      });
    }

    if (message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 1000 characters.",
      });
    }

    const products = await Product.find({
      isActive: true,
      stock: { $gt: 0 },
    })
      .select("name description price category brand rating stock")
      .limit(40)
      .lean();

    const reply = await generateShoppingResponse(message.trim(), products);

    return res.status(200).json({
      success: true,
      data: { reply },
    });
  } catch (error) {
    console.error("CHATBOT ERROR:", error.message);
    return next(error);
  }
};
