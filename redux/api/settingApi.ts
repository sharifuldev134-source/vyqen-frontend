import { baseApi } from "./baseApi";

export type SettingType = "terms" | "returns" | "privacy" | (string & {});

export interface Setting {
  _id: string;
  type: SettingType;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface SettingsResponse {
  success: boolean;
  message: string;
  data: Setting[];
}

export const settingApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSettingsByType: build.query<SettingsResponse, SettingType>({
      query: (type) => `setting/${type}`,
    }),
  }),
});

export const { useGetSettingsByTypeQuery } = settingApi;
