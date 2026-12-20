import { baseApi } from "./baseApi";
import type { Product } from "@/data/products";

interface ApiProduct {
  _id: string;
  title: string;
  category: { _id: string; name: string; type?: string } | null;
  badge?: string | null;
  shortDescription: string;
  fullDescription: string;
  price: number;
  originalPrice: number | null;
  inStock: boolean;
  stockQuantity?: number;
  stockStatusText?: string;
  images: string[];
  specifications?: {
    output?: string;
    power?: string;
    craft?: string;
    warranty?: string;
    isInsured?: boolean;
  };
}

interface ProductsResponse {
  success: boolean;
  message: string;
  pagination: { page: number; limit: number; total: number; totalPage: number };
  data: ApiProduct[];
}

// Maps an API product to the shape the existing UI components expect.
export const mapApiProduct = (p: ApiProduct): Product => {
  const images = p.images ?? [];
  const s = p.specifications ?? {};
  return {
    id: p._id,
    name: p.title,
    tagline: p.shortDescription,
    description: p.fullDescription,
    price: p.price,
    originalPrice: p.originalPrice ?? undefined,
    rating: 0,
    reviewsCount: 0,
    category: (p.category?.name ?? "") as Product["category"],
    image: images[0] ?? "",
    secondaryImage: images[1] ?? images[0] ?? "",
    gallery: images,
    badge: p.badge || undefined,
    isGaming: p.category?.type === "gaming",
    isApi: true,
    stockStatusText: p.stockStatusText,
    output: s.output,
    power: s.power,
    craft: s.craft,
    warranty: s.warranty,
    isInsured: s.isInsured,
    inStock: p.inStock,
    stockQuantity: p.stockQuantity,
    designer: "",
    dimensions: "",
    materials: s.craft ? [s.craft] : [],
    lumens: s.output,
    wattage: s.power,
    features: [],
  };
};

interface SingleProductResponse {
  success: boolean;
  message: string;
  data: ApiProduct;
}

export const productApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAllProducts: build.query<Product[], void>({
      query: () => "product/get-all?limit=500", // whole catalogue; filtering happens on the page
      transformResponse: (res: ProductsResponse) => res.data.map(mapApiProduct),
    }),
    getSingleProduct: build.query<Product, string>({
      query: (id) => `product/get-single/${id}`,
      transformResponse: (res: SingleProductResponse) => mapApiProduct(res.data),
    }),
  }),
});

export const { useGetAllProductsQuery, useGetSingleProductQuery } = productApi;
