import { baseApi } from "./baseApi";

export interface CreateContactPayload {
  name: string;
  phone: string;
  email?: string;
  description: string;
}

export interface CreateContactResponse {
  success: boolean;
  message: string;
  data?: unknown;
}

export const contactApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createContact: build.mutation<CreateContactResponse, CreateContactPayload>({
      query: (body) => ({ url: "contactus/create", method: "POST", body }),
    }),
  }),
});

export const { useCreateContactMutation } = contactApi;
