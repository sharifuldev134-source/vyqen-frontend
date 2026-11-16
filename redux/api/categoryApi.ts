import { baseApi } from "./baseApi";

export interface Category {
  _id: string;
  name: string;
  designCount: number;
  displayOrder: number;
  isActive: boolean;
  type?: string;
  createdAt: string;
  updatedAt: string;
}

interface CategoriesResponse {
  success: boolean;
  message: string;
  data: Category[];
}

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAllCategories: build.query<CategoriesResponse, void>({
      query: () => "category/get-all",
    }),
  }),
});

export const { useGetAllCategoriesQuery } = categoryApi;
