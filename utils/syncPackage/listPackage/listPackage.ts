//utils/syncFlow/searchPackage/searchPackage.ts
import { APIResponse } from "@playwright/test";
import type { PackageSearchResponse } from "./listPackage-type";
import { BaseApi } from "../../Base/base";

export class PackageSearch extends BaseApi {
  private baseUrl = "https://stgiran-vip.takhfifan.com/api/v1";

  //------------------PACKAGE SEARCH---------------------------

  async packageSearchRequest(
    token: string,
    businessId: number,
    packageType: string = "virtual",
    limit: number = 10,
    offset: number = 0,
    url?: string,
    name?: string,
  ): Promise<APIResponse> {
    const finalUrl = url || `${this.baseUrl}/user_panel/package`;

    this.response = await this.request.get(finalUrl, {
      params: {
        "filters[package_type]": packageType,
        "filters[business_id]": businessId,
        ...(name === undefined ? {} : { "filters[name]": name }),
        "filters[sort_order]": "desc",
        offset: offset,
        limit: limit,
      },
      headers: {
        "Content-Type": "application/json",
        // مطابق با هدرهای ارسالی در cURL شما
        Authorization: `Bearer ${token}`,
      },
    });

    return this.response;
  }

  async getPackageSearchResponse(): Promise<PackageSearchResponse> {
    if (!this.response) {
      throw new Error("No response found. Call packageSearchRequest() first.");
    }

    const responseJson = await this.response.json();

    return {
      total_entries: responseJson.total_entries,
      data: responseJson.data,
    };
  }
}
