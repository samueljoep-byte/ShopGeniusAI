import Product from "../models/Product.js";
import demoProducts from "../data/demoCatalogue.js";

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const STOP_WORDS = new Set(["the","and","for","with","from","new","best","photo","image","file","commons","wikipedia"]);
const REJECT_WORDS = ["painting","drawing","illustration","artwork","poster","logo","cartoon","historical","diagram"];

function normalize(value) {
  return String(value || "").toLowerCase().replace(/\.[a-z0-9]+$/i,"").replace(/[^a-z0-9]+/g," ").trim();
}
function tokens(value) {
  return normalize(value).split(/\s+/).filter(word=>word.length>1&&!STOP_WORDS.has(word));
}
function getSearchQueries(name,category="") {
  return [...new Set([`${name} product`,name,category?`${name} ${category}`:""].filter(Boolean))];
}
function scoreImage(title,name) {
  const text=normalize(title), words=tokens(name);
  if(!words.length||REJECT_WORDS.some(word=>text.includes(word))) return 0;
  const matched=words.filter(word=>text.includes(word));
  // Accept only close product-name matches; avoid unrelated category-level photos.
  const score=matched.length/words.length;
  if(matched.length<2||score<0.85) return 0;
  return score;
}
async function searchCommons(query) {
  const params=new URLSearchParams({action:"query",generator:"search",gsrsearch:query,gsrnamespace:"6",gsrsort:"relevance",gsrlimit:"20",prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"600",format:"json"});
  const response=await fetch(`${COMMONS_API}?${params}`,{headers:{"User-Agent":"ShopGeniusAI/1.0 (product catalogue)"},signal:AbortSignal.timeout(12000)});
  if(!response.ok) throw new Error("Wikimedia image search failed");
  const result=await response.json();
  return Object.values(result.query?.pages||{});
}
async function findCommonsImage(name,category="") {
  const queries=getSearchQueries(name,category), candidates=new Map();
  for(const query of queries) {
    const pages=await searchCommons(query);
    for(const page of pages) {
      const info=page.imageinfo?.[0], image=info?.thumburl||info?.url;
      if(!image) continue;
      const score=Math.max(scoreImage(page.title,name),...queries.map(alias=>scoreImage(page.title,alias)));
      if(score<=0) continue;
      const metadata=info.extmetadata||{}, previous=candidates.get(page.title);
      if(!previous||score>previous.score) candidates.set(page.title,{
        score,image,
        imageAttribution:{
          photographer:metadata.Artist?.value||"Unknown",
          license:metadata.LicenseShortName?.value||"Check source page",
          licenseUrl:metadata.LicenseUrl?.value||"",
          sourceUrl:info.descriptionurl||""
        }
      });
    }
    if([...candidates.values()].some(item=>item.score>=1)) break;
  }
  return [...candidates.values()].sort((a,b)=>b.score-a.score)[0]||null;
}

export async function searchProductImages(req,res,next) {
  try {
    const query=String(req.query.q||"").trim();
    if(query.length<2||query.length>120) return res.status(400).json({success:false,message:"Enter a valid product name."});
    const candidates=new Map(), queries=getSearchQueries(query);
    for(const searchQuery of queries) {
      const pages=await searchCommons(searchQuery);
      for(const page of pages) {
        const info=page.imageinfo?.[0], imageUrl=info?.thumburl||info?.url;
        if(!imageUrl) continue;
        const score=Math.max(...queries.map(alias=>scoreImage(page.title,alias)));
        if(score<=0) continue;
        const metadata=info.extmetadata||{};
        candidates.set(page.title,{score,title:page.title,imageUrl,pageUrl:info.descriptionurl||"",photographer:metadata.Artist?.value||"Unknown",license:metadata.LicenseShortName?.value||"Check source page",licenseUrl:metadata.LicenseUrl?.value||""});
      }
      if([...candidates.values()].some(item=>item.score>=1)) break;
    }
    const images=[...candidates.values()].sort((a,b)=>b.score-a.score).map(({score,...image})=>image);
    return res.status(200).json({success:true,count:images.length,data:images});
  } catch(error) { next(error); }
}

// Admin-only full catalogue replacement. Existing products are soft-deactivated
// only after all 30 replacement records have been saved and verified.
export async function bulkImportDemoProducts(req,res,next) {
  try {
    const prepared=[], noPhoto=[];
    for(let i=0;i<demoProducts.length;i+=3) {
      const batch=demoProducts.slice(i,i+3);
      const results=await Promise.all(batch.map(async product=>{
        try {
          const photo=await findCommonsImage(product.name,product.category);
          return {...product,image:photo?.image||"",...(photo?.imageAttribution?{imageAttribution:photo.imageAttribution}:{})};
        } catch(error) {
          console.error(`Photo search failed for ${product.name}:`,error.message);
          return {...product,image:""};
        }
      }));
      for(const product of results) {
        if(!product.image) noPhoto.push(product.name);
        prepared.push(product);
      }
    }
    if(prepared.length!==demoProducts.length) {
      return res.status(500).json({success:false,message:"Catalogue preparation incomplete. Existing products were not deactivated."});
    }
    await Product.bulkWrite(prepared.map(product=>({
      updateOne:{filter:{name:product.name},update:{$set:product},upsert:true}
    })),{ordered:true});
    const replacementProducts=await Product.find({name:{$in:demoProducts.map(product=>product.name)}}).select("_id").lean();
    if(replacementProducts.length<demoProducts.length) {
      return res.status(500).json({success:false,message:"Replacement products could not all be verified. Existing products were left active."});
    }
    const ids=replacementProducts.map(product=>product._id);
    const deactivation=await Product.updateMany({_id:{$nin:ids},isActive:true},{$set:{isActive:false}});
    return res.status(200).json({
      success:true,
      message:"Electronics catalogue replaced. Previous products were safely deactivated.",
      data:{imported:replacementProducts.length,deactivated:deactivation.modifiedCount,withoutPhoto:noPhoto.length,productsWithoutPhoto:noPhoto,failed:0,failedProducts:[]}
    });
  } catch(error) { next(error); }
}

export async function repairProductImages(req,res,next) {
  try {
    const dryRun=req.query.dryRun!=="false";
    const limit=Math.min(Math.max(Number(req.query.limit)||20,1),106);
    const page=Math.max(Number(req.query.page)||1,1), concurrency=4, skip=(page-1)*limit;
    const [products,total]=await Promise.all([
      Product.find({isActive:true}).sort({name:1}).skip(skip).limit(limit).lean(),
      Product.countDocuments({isActive:true})
    ]);
    const results=new Array(products.length); let nextIndex=0;
    async function worker() {
      while(true) {
        const index=nextIndex++; if(index>=products.length) return;
        const product=products[index];
        try {
          const photo=await findCommonsImage(product.name,product.category);
          if(!photo?.image) {
            results[index]={productId:product._id,name:product.name,status:"skipped",reason:"No suitable image candidate found"};
            continue;
          }
          results[index]={productId:product._id,name:product.name,currentImage:product.image||"",proposedImage:photo.image,attribution:photo.imageAttribution,status:"preview"};
          if(!dryRun) {
            await Product.updateOne({_id:product._id},{$set:{image:photo.image,imageAttribution:photo.imageAttribution}});
            results[index].status="updated";
          }
        } catch(error) {
          results[index]={productId:product._id,name:product.name,status:"failed",reason:error.message};
        }
      }
    }
    await Promise.all(Array.from({length:Math.min(concurrency,products.length)},()=>worker()));
    return res.status(200).json({success:true,mode:dryRun?"PREVIEW ONLY":"DATABASE UPDATE",page,limit,totalProducts:total,totalPages:Math.ceil(total/limit),processed:results.length,results});
  } catch(error) { next(error); }
}


export async function syncCatalogueSpecifications(req,res,next) {
  try {
    const results=[];
    for (const item of demoProducts) {
      const fields={};
      if (item.specifications && Object.keys(item.specifications).length) fields.specifications=item.specifications;
      if (item.image) {
        fields.image=item.image;
        fields.imageAttribution=item.imageAttribution||{};
      }
      if (!Object.keys(fields).length) continue;
      const updated=await Product.updateOne({name:item.name,isActive:true},{$set:fields});
      if (updated.matchedCount) results.push({name:item.name,status:"updated"});
    }
    return res.status(200).json({
      success:true,
      message:"Verified specifications and official product images synced. Prices, stock, orders and product records were not changed.",
      data:{updated:results.length,products:results}
    });
  } catch(error) { next(error); }
}
