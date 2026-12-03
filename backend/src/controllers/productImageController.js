
import Product from "../models/Product.js";
import demoProducts from "../data/demoCatalogue.js";

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

// Product-specific aliases improve search results.
const SEARCH_ALIASES = {
  "skipping rope": ["jump rope", "skipping rope equipment"],
  "fitness smartwatch": ["fitness tracker watch", "smart fitness watch"],
  "cycling helmet": ["bicycle helmet", "bike safety helmet"],
  "badminton racket": ["badminton racquet", "badminton racket equipment"],
  football: ["soccer ball", "association football ball"],
  "cricket bat": ["cricket bat equipment"],
  treadmill: ["exercise treadmill machine"],
  "resistance bands": ["fitness resistance bands exercise"],
  "adjustable dumbbells": ["adjustable dumbbell weights"],
  "yoga mat": ["yoga exercise mat"],
};

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "new", "best",
  "photo", "image", "file", "commons", "wikipedia",
]);

const REJECT_WORDS = [
  "painting", "drawing", "illustration", "artwork",
  "poster", "logo", "cartoon", "historical", "diagram",
];

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokens(value) {
  return normalize(value)
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function getSearchQueries(name, category = "") {
  const normalizedName = normalize(name);
  const aliases = SEARCH_ALIASES[normalizedName] || [];

  return [...new Set([
    ...aliases,
    `${name} product`,
    name,
    category ? `${name} ${category}` : "",
  ].filter(Boolean))];
}

function scoreImage(title, name) {
  const titleText = normalize(title);
  const productTokens = tokens(name);

  if (!productTokens.length) return 0;

  if (REJECT_WORDS.some((word) => titleText.includes(word))) {
    return 0;
  }

  const matched = productTokens.filter((word) =>
    titleText.includes(word)
  );

  const requiredMatches = productTokens.length >= 2 ? 2 : 1;
  const score = matched.length / productTokens.length;

  // Strict matching prevents unrelated category images.
  if (matched.length < requiredMatches || score < 0.85) {
    return 0;
  }

  return score;
}

async function searchCommons(query) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrnamespace: "6",
    gsrsort: "relevance",
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "600",
    format: "json",
  });

  const response = await fetch(
    `${COMMONS_API}?${params.toString()}`,
    {
      headers: {
        "User-Agent": "ShopGeniusAI/1.0 (product catalogue)",
      },
      signal: AbortSignal.timeout(12000),
    }
  );

  if (!response.ok) {
    throw new Error("Wikimedia image search failed");
  }

  const result = await response.json();

  return Object.values(result.query?.pages || {});
}

async function findCommonsImage(name, category = "") {
  const queries = getSearchQueries(name, category);
  const candidates = new Map();

  for (const query of queries) {
    const pages = await searchCommons(query);

    for (const page of pages) {
      const info = page.imageinfo?.[0];

      if (!info) continue;

      const image = info.thumburl || info.url;

      if (!image) continue;

      const score = Math.max(
        ...queries.map((alias) => scoreImage(page.title, alias))
      );

      if (score <= 0) continue;

      const previous = candidates.get(page.title);

      if (!previous || score > previous.score) {
        const metadata = info.extmetadata || {};

        candidates.set(page.title, {
          score,
          image,
          imageAttribution: {
            photographer: metadata.Artist?.value || "Unknown",
            license: metadata.LicenseShortName?.value || "Check source page",
            licenseUrl: metadata.LicenseUrl?.value || "",
            sourceUrl: info.descriptionurl || "",
          },
        });
      }
    }

    if ([...candidates.values()].some((item) => item.score >= 1)) {
      break;
    }
  }

  return [...candidates.values()]
    .sort((a, b) => b.score - a.score)[0] || null;
}

export async function searchProductImages(req, res, next) {
  try {
    const query = String(req.query.q || "").trim();

    if (query.length < 2 || query.length > 120) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid product name.",
      });
    }

    const queries = getSearchQueries(query);
    const candidates = new Map();

    for (const searchQuery of queries) {
      const pages = await searchCommons(searchQuery);

      for (const page of pages) {
        const info = page.imageinfo?.[0];

        if (!info) continue;

        const imageUrl = info.thumburl || info.url;

        if (!imageUrl) continue;

        const score = Math.max(
          ...queries.map((alias) => scoreImage(page.title, alias))
        );

        if (score <= 0) continue;

        const metadata = info.extmetadata || {};

        candidates.set(page.title, {
          score,
          title: page.title,
          imageUrl,
          pageUrl: info.descriptionurl || "",
          photographer: metadata.Artist?.value || "Unknown",
          license: metadata.LicenseShortName?.value || "Check source page",
          licenseUrl: metadata.LicenseUrl?.value || "",
        });
      }

      if ([...candidates.values()].some((item) => item.score >= 1)) {
        break;
      }
    }

    const images = [...candidates.values()]
      .sort((a, b) => b.score - a.score)
      .map(({ score: _score, ...image }) => image);

    return res.status(200).json({
      success: true,
      count: images.length,
      data: images,
    });
  } catch (error) {
    next(error);
  }
}

// Add missing demo products without replacing or deactivating
// existing products.
export async function bulkImportDemoProducts(req, res, next) {
  try {
    const existingProducts = await Product.find({})
      .select("name")
      .lean();

    const existingNames = new Set(
      existingProducts.map((product) =>
        String(product.name || "").trim().toLowerCase()
      )
    );

    const candidates = demoProducts.filter(
      (product) =>
        !existingNames.has(product.name.trim().toLowerCase())
    );

    const imported = [];
    const noPhoto = [];
    const failed = [];

    for (let i = 0; i < candidates.length; i += 3) {
      const batch = candidates.slice(i, i + 3);

      const results = await Promise.all(
        batch.map(async (product) => {
          try {
            const photo = await findCommonsImage(
              product.name,
              product.category
            );

            return {
              ...product,
              image: photo?.image || "",
              imageAttribution: photo?.imageAttribution || null,
            };
          } catch (error) {
            console.error(
              `Photo search failed for ${product.name}:`,
              error.message
            );

            return {
              ...product,
              image: "",
              imageAttribution: null,
            };
          }
        })
      );

      for (const product of results) {
        if (!product.image) {
          noPhoto.push(product.name);
        }

        try {
          const saved = await Product.create(product);
          imported.push(saved);
        } catch (error) {
          failed.push({
            name: product.name,
            reason: error.message,
          });
        }
      }
    }

    return res.status(201).json({
      success: true,
      message: "Additive demo catalogue import completed.",
      data: {
        imported: imported.length,
        skippedDuplicates: demoProducts.length - candidates.length,
        withoutPhoto: noPhoto.length,
        failed: failed.length,
        failedProducts: failed,
        products: imported,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function repairProductImages(req, res, next) {
  try {
    const dryRun = req.query.dryRun !== "false";
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 20, 1),
      106
    );

    const page = Math.max(Number(req.query.page) || 1, 1);
    const concurrency = 4;
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find({ isActive: true })
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments({ isActive: true }),
    ]);

    const results = new Array(products.length);
    let nextIndex = 0;

    async function worker() {
      while (true) {
        const index = nextIndex++;

        if (index >= products.length) return;

        const product = products[index];

        try {
          const photo = await findCommonsImage(
            product.name,
            product.category
          );

          if (!photo?.image) {
            results[index] = {
              productId: product._id,
              name: product.name,
              status: "skipped",
              reason: "No suitable image candidate found",
            };

            continue;
          }

          results[index] = {
            productId: product._id,
            name: product.name,
            currentImage: product.image || "",
            proposedImage: photo.image,
            attribution: photo.imageAttribution,
            status: "preview",
          };

          if (!dryRun) {
            await Product.updateOne(
              { _id: product._id },
              {
                $set: {
                  image: photo.image,
                  imageAttribution: photo.imageAttribution,
                },
              }
            );

            results[index].status = "updated";
          }
        } catch (error) {
          results[index] = {
            productId: product._id,
            name: product.name,
            status: "failed",
            reason: error.message,
          };
        }
      }
    }

    await Promise.all(
      Array.from(
        { length: Math.min(concurrency, products.length) },
        () => worker()
      )
    );

    return res.status(200).json({
      success: true,
      mode: dryRun ? "PREVIEW ONLY" : "DATABASE UPDATE",
      page,
      limit,
      totalProducts: total,
      totalPages: Math.ceil(total / limit),
      processed: results.length,
      results,
    });
  } catch (error) {
    next(error);
  }
}

export async function syncCatalogueSpecifications(req, res, next) {
  try {
    const results = [];

    for (const item of demoProducts) {
      const fields = {};

      if (
        item.specifications &&
        Object.keys(item.specifications).length
      ) {
        fields.specifications = item.specifications;
      }

      if (item.image) {
        fields.image = item.image;
        fields.imageAttribution = item.imageAttribution || {};
      }

      if (!Object.keys(fields).length) continue;

      const updated = await Product.updateOne(
        { name: item.name, isActive: true },
        { $set: fields }
      );

      if (updated.matchedCount) {
        results.push({
          name: item.name,
          status: "updated",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Specifications and official product images synced. Prices, stock, orders and product records were not changed.",
      data: {
        updated: results.length,
        products: results,
      },
    });
  } catch (error) {
    next(error);
  }
}
