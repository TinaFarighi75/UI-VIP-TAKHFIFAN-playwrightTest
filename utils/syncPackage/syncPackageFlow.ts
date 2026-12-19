import { expect, type APIRequestContext, type APIResponse } from "@playwright/test";
import { setTimeout as delay } from "node:timers/promises";
import { BaseApi } from "../Base/base";
import { retryTemporaryGatewayError } from "../Base/gatewayRetry";
import { SupervisorsApproval } from "./approve/approve";
import { Completed } from "./completed/completed";
import { PackageSearch } from "./listPackage/listPackage";
import { Sync } from "./syc/syncPackages";

const syncTimeoutMinutes = 6;

export class SyncPackageFlow extends BaseApi {
  public listPackage: PackageSearch;
  public completed: Completed;
  public approve: SupervisorsApproval;
  public sync: Sync;

  constructor(request: APIRequestContext) {
    super(request);
    this.listPackage = new PackageSearch(request);
    this.completed = new Completed(request);
    this.approve = new SupervisorsApproval(request);
    this.sync = new Sync(request);
  }

  private async checkResponse(response: APIResponse, step: string) {
    if (!response.ok()) {
      throw new Error(`${step} failed with HTTP ${response.status()}`);
    }
  }

  private async readPackageDetails(
    token: string,
    packageId: number | string,
    businessId: number,
    packageType: string,
  ) {
    const response = await retryTemporaryGatewayError(() => this.request.get(
      `https://stgiran-vip.takhfifan.com/api/v1/user_panel/package/${encodeURIComponent(String(packageId))}`,
      { headers: { Authorization: `Bearer ${token}` }, timeout: 15_000 },
    ));
    try {
      if (response.status() === 404) return undefined;
      await this.checkResponse(response, `Read package ${packageId}`);
      const { data } = (await response.json()) as {
        data: {
          id: string;
          attributes: {
            business: { id: number | string };
            package_type: string;
            name: string;
            images?: unknown[] | null;
            v3_id: number | null;
            workflow_state: string;
          };
        };
      };
      if (
        String(data.id) !== String(packageId) ||
        String(data.attributes.business.id) !== String(businessId) ||
        data.attributes.package_type !== packageType
      ) {
        throw new Error(`Package ${packageId} does not match business ${businessId} and type ${packageType}`);
      }
      return data;
    } finally {
      await response.dispose();
    }
  }

  async expectCreatedPackageImages(
    token: string,
    packageId: string,
    businessId: number,
    packageType: string,
    name: string,
    expectedCount?: number,
  ): Promise<void> {
    const imageCount = expect.poll(async () => {
      const details = await this.readPackageDetails(token, packageId, businessId, packageType);
      if (details?.attributes.name !== name) return undefined;
      return details.attributes.images?.length ?? 0;
    }, {
      timeout: 45_000,
      message: `تعداد تصاویر ذخیره‌شده برای آگهی ${packageId} «${name}»`,
    });
    if (expectedCount === undefined) {
      await imageCount.toBeGreaterThan(0);
    } else {
      await imageCount.toBe(expectedCount);
    }
  }

  async findCreatedPackageId(
    token: string,
    businessId: number,
    packageType: string,
    name: string,
  ): Promise<string> {
    let packageId: string | undefined;
    await expect.poll(async () => {
      const response = await retryTemporaryGatewayError(() =>
        this.listPackage.packageSearchRequest(
          token, businessId, packageType, 30, 0, undefined, name,
        ),
      );
      try {
        await this.checkResponse(response, `Find created package «${name}»`);
        const { data } = await this.listPackage.getPackageSearchResponse();
        packageId = data.find(({ attributes }) =>
          attributes.name === name &&
          String(attributes.business.id) === String(businessId) &&
          attributes.package_type === packageType,
        )?.id;
        return packageId;
      } finally {
        await response.dispose();
      }
    }, {
      timeout: 45_000,
      intervals: [1_000, 3_000, 5_000],
      message: `شناسهٔ آگهی «${name}» برای کسب‌وکار ${businessId}`,
    }).toBeDefined();
    if (!packageId) throw new Error(`شناسهٔ آگهی «${name}» پیدا نشد`);
    return packageId;
  }

  private async findPackage(
    token: string,
    businessId: number,
    packageType: string,
    packageId?: number | string,
  ) {
    const limit = 10;
    let offset = 0;

    do {
      const response = await retryTemporaryGatewayError(() => this.listPackage.packageSearchRequest(
        token,
        businessId,
        packageType,
        limit,
        offset,
      ));
      await this.checkResponse(response, "List packages");
      const result = await this.listPackage.getPackageSearchResponse();
      const target =
        packageId === undefined
          ? result.data[0]
          : result.data.find((item) => String(item.id) === String(packageId));

      if (target) return target;
      offset += result.data.length;
      if (!result.data.length || offset >= result.total_entries) break;
    } while (packageId !== undefined);

    throw new Error(
      `Package ${packageId ?? "(latest)"} not found for business ${businessId}`,
    );
  }

  // بدون requestedPackageId، جدیدترین پکیج لیست انتخاب می‌شود.
  async executeFullSyncFlow(
    token: string,
    businessId: number,
    packageType: string = "virtual",
    requestedPackageId?: number | string,
  ) {
    const target = requestedPackageId === undefined
      ? await this.findPackage(token, businessId, packageType)
      : await this.readPackageDetails(token, requestedPackageId, businessId, packageType);
    const packageId = target?.id;

    if (!target || !packageId) {
      throw new Error("Package ID is missing in the list response");
    }
    if (target.attributes.v3_id !== null) {
      throw new Error(
        `Expected v3_id to be null before sync for package ${packageId}`,
      );
    }

    const completedRes = await this.completed.completedRequest(
      token,
      packageId,
      "complete",
    );
    await this.checkResponse(completedRes, "Complete package");

    const approvalRes = await this.approve.approvalRequest(
      token,
      packageId,
      "approve",
    );
    await this.checkResponse(approvalRes, "Approve package");

    const syncRes = await this.sync.syncRequest(token, packageId, "sync");
    await this.checkResponse(syncRes, "Sync package");
    const syncResult = await syncRes.json().catch(() => undefined);
    if (syncResult?.error || syncResult?.errors || syncResult?.success === false) {
      throw new Error(`Sync package ${packageId} rejected: ${JSON.stringify(syncResult.error || syncResult.errors || syncResult.msg)}`);
    }

    const deadline = Date.now() + syncTimeoutMinutes * 60_000;
    let lastState: string | undefined;
    do {
      const syncedPackage = await this.readPackageDetails(
        token, packageId, businessId, packageType,
      );
      const v3Id = syncedPackage?.attributes.v3_id;
      lastState = syncedPackage?.attributes.workflow_state;
      if (typeof v3Id === "number" && v3Id > 0) {
        return { packageId, v3Id, completedRes, approvalRes, syncRes };
      }

      const remaining = deadline - Date.now();
      if (remaining <= 0) break;
      await delay(Math.min(5_000, remaining));
    } while (Date.now() <= deadline);

    throw new Error(
      `Package ${packageId} did not receive a valid v3_id within ${syncTimeoutMinutes} minutes. Last state: ${lastState ?? "unknown"}. Sync response: ${String(syncResult?.msg ?? syncResult?.message ?? "—")}`,
    );
  }
}
