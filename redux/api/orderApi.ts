import { baseApi } from "./baseApi";

export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  deliveryDestination: {
    fullName: string;
    contactPhone: string;
    email?: string;
    city: string;
    streetAddress: string;
    orderNotes?: string;
  };
  // Prices, discount and totals are calculated on the server
  pricing: {
    promoCode?: string;
    deliveryArea: "inside_dhaka" | "outside_dhaka";
  };
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data?: {
    _id?: string;
    orderId?: string;
    orderNumber?: string;
    pricing?: { totalAmount: number; deliveryCharge: number; discount?: number };
  };
}

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

export interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  items: { title: string; image: string; quantity: number; price: number }[];
  pricing: {
    subtotal: number;
    promoCode?: string;
    discount?: number;
    deliveryArea: "inside_dhaka" | "outside_dhaka";
    deliveryCharge: number;
    totalAmount: number;
  };
  payableAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: "unpaid" | "paid" | "refunded";
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createOrder: build.mutation<CreateOrderResponse, CreateOrderPayload>({
      query: (body) => ({ url: "order/create", method: "POST", body }),
    }),
    // Public tracking: order number + the phone used at checkout
    trackOrder: build.query<{ success: boolean; message: string; data: TrackedOrder }, { orderNumber: string; phone: string }>({
      query: ({ orderNumber, phone }) => ({
        url: `order/track/${encodeURIComponent(orderNumber.trim().toUpperCase())}`,
        params: { phone: phone.trim() },
      }),
    }),
  }),
});

export const { useCreateOrderMutation, useLazyTrackOrderQuery } = orderApi;
