
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const MODEL = process.env.OLLAMA_MODEL || "llama3.2:3b";

export const generateShoppingResponse = async (message, products) => {
  const productContext = products.map((product) => ({
    id: product._id,
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    brand: product.brand,
    stock: product.stock,
  }));

  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      messages: [
        {
          role: "system",
          content: `You are ShopGenius AI, a friendly online shopping assistant.

Help customers find products from the provided store catalogue.
Only recommend products present in the catalogue.
Never invent product names, prices, brands, or stock.
Explain recommendations in simple English.
If no matching product exists, say so politely.
Do not claim to place orders or process payments.`,
        },
        {
          role: "user",
          content: `Customer message: ${message}

Available store products:
${JSON.stringify(productContext, null, 2)}`,
        },
      ],
     options: {
  temperature: 0.4,
  num_gpu: 0
},
    }),
  });

  if (!response.ok) {
    const errorDetails = await response.text();
    throw new Error(
      `Ollama error (${response.status}): ${errorDetails}`
    );
  }

  const data = await response.json();

  return (
    data.message?.content ||
    "Sorry, I couldn't generate a response. Please try again."
  );
};

export const generateProductDescription = async ({
  name,
  category,
  brand,
  features,
  targetAudience,
}) => {
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      messages: [
        {
          role: "system",
          content: `You are an expert e-commerce product copywriter.
Write attractive, professional product descriptions.
Use simple English.
Do not invent technical specifications, certifications,
warranties, or features that were not provided.
Return only the product description.`,
        },
        {
          role: "user",
          content: `Write a product description for:

Product: ${name}
Category: ${category}
Brand: ${brand || "Not specified"}
Features: ${features || "Not specified"}
Target audience: ${targetAudience || "General customers"}

Make it professional and customer-friendly.`,
        },
      ],
     options: {
  temperature: 0.4,
  num_gpu: 0
},
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama error: ${await response.text()}`);
  }

  const data = await response.json();

  return data.message?.content || "";
};
