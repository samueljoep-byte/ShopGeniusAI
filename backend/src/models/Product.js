
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: 2,
      maxlength: 120
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: 2000
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: 0
    },

    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true
    },

    brand: {
      type: String,
      trim: true,
      default: "Generic"
    },

    image: {
      type: String,
      trim: true,
      default: ""
    },
    imageAttribution: {
  photographer: {
    type: String,
    default: ""
  },
  license: {
    type: String,
    default: ""
  },
  licenseUrl: {
    type: String,
    default: ""
  },
  sourceUrl: {
    type: String,
    default: ""
  }
},

    stock: {
      type: Number,
      default: 0,
      min: 0
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

productSchema.index({ name: 1, category: 1 });

const Product = mongoose.model("Product", productSchema);

export default Product;
