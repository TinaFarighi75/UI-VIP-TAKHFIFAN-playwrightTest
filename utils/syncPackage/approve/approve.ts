//utils/syncFlow/supervisorsApproval/supervisorsApproval.ts
import { APIResponse } from "@playwright/test";
import type { ApprovalResponse } from "./approve-type";
import { BaseApi } from "../../Base/base";

export class SupervisorsApproval extends BaseApi {
  private baseUrl = "https://stgiran-vip.takhfifan.com/api/v1";

  //------------------SUPERVISOR'S APPROVAL---------------------------

  async approvalRequest(
    token: string,
    package_id: number | string,
    workflow_state: string = "approve",
    url?: string,
  ): Promise<APIResponse> {
    const finalUrl =
      url || `${this.baseUrl}/user_panel/package/${package_id}/update_state`;

    this.response = await this.request.post(finalUrl, {
      data: {
        workflow_state: workflow_state,
      },
      headers: {
        Accept: "application/json, text/plain, */*",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return this.response;
  }

  async getApprovalResponse(): Promise<ApprovalResponse> {
    if (!this.response) {
      throw new Error("No response found. Call approvalRequest() first.");
    }

    const responseJson = await this.response.json();

    return {
      msg: responseJson.msg,
    };
  }
}
