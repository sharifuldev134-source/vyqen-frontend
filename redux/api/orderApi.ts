import { baseApi } from "./baseApi";

export interface CreateOrderPayload {
  items: { productId: string; quantity: number; price: number }[];
  deliveryDestination: {
    fullName: string;
    contactPhone: string;
    email?: string;
    city: string;
    streetAddress: string;
    orderNotes?: string;
  };
  pricing: {
    subtotal: number;
    promoCode?: string;
    discount?: number;
    deliveryArea: "inside_dhaka" | "outside_dhaka";
    deliveryCharge: number;
    totalAmount: number;
  };
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data?: { _id?: string; orderId?: string; orderNumber?: string };
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createOrder: build.mutation<CreateOrderResponse, CreateOrderPayload>({
      query: (body) => ({ url: "order/create", method: "POST", body }),
    }),
  }),
});

export const { useCreateOrderMutation } = orderApi;
