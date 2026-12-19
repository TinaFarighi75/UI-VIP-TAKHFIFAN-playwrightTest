import { vendorMediaData } from "../../../test-data/vendorPicData";
import { test, expect } from "../../../utils/fixtures";
import { retryTemporaryGatewayError } from "../../../utils/Base/gatewayRetry";

type PackageDetails = {
  data: {
    id: string;
    attributes: {
      business: { id: number | string };
      images: Array<{ path: string }> | null;
      workflow_state: string;
      v3_id: number | null;
      available_states: Array<{ value: string }>;
    };
  };
};

test.describe("Image editing and re-syncing the package @editPackage @HappySenarios @editPackageHappySenarios", () => {
  const packageId = process.env.PACKAGE_ID?.trim() || "253551";
  const businessId = process.env.BUSINESS_ID?.trim() || "100872";
  test.describe.configure({ retries: 0 });
  test.setTimeout(360_000);

  test("حذف تصاویر موجود یا افزودن لوگو به همان پکیج", async ({
    page,
    request,
    createPackageApi,
    syncPackageFlowApi,
    authTokenAdmin,
  }) => {
    expect(packageId, "شناسه پکیج در پنل VIP").toMatch(/^[1-9]\d*$/);
    expect(businessId, "شناسه کسب‌وکار در پنل VIP").toMatch(/^[1-9]\d*$/);
    const editPath = `/panel/app/dashboards/package/edit/${packageId}`;
    const detailPath = `/api/v1/user_panel/package/${packageId}`;

    const readPackage = async () => {
      const response = await retryTemporaryGatewayError(() => request.get(detailPath, {
        headers: { Authorization: `Bearer ${authTokenAdmin}` },
        timeout: 15_000,
      }));
      try {
        expect(
          response.ok(),
          `خواندن پکیج ${packageId} با HTTP ${response.status()}`,
        ).toBe(true);
        const { data } = (await response.json()) as PackageDetails;
        expect(String(data.id)).toBe(packageId);
        expect(
          String(data.attributes.business.id),
          "پکیج باید متعلق به کسب‌وکار ورودی باشد",
        ).toBe(businessId);
        return data.attributes;
      } finally {
        await response.dispose();
      }
    };

    await test.step("بررسی تصاویر، تغییر و تأیید ذخیره", async () => {
      const before = await readPackage();
      expect(
        before.v3_id,
        `پکیج ${packageId} باید قبلاً سینک شده باشد`,
      ).toBeGreaterThan(0);
      const oldCount = before.images?.length ?? 0;
      const expectedCount = oldCount > 0 ? 0 : 1;

      await page.goto(editPath, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(editPath);
      const packageInfo = createPackageApi.packageInfo;
      await expect(packageInfo.getCreatePackagePackageInfoName()).toHaveValue(
        /\S/,
        { timeout: 30_000 },
      );
      const thumbnails = page.locator(
        "div:has(> div > img) > .simple-icon-trash",
      );
      await expect(thumbnails).toHaveCount(oldCount, { timeout: 15_000 });

      if (oldCount > 0) {
        for (let remaining = oldCount; remaining > 0; remaining--) {
          await thumbnails.first().click({ timeout: 10_000 });
          await expect(thumbnails).toHaveCount(remaining - 1);
        }
      } else {
        await packageInfo.uploadPictureScenario({
          filePath: vendorMediaData.logo.validLogoPath,
        });
      }
      await expect(thumbnails).toHaveCount(expectedCount);

      const [saved] = await Promise.all([
        page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === detailPath &&
            response.request().method() === "PUT",
          { timeout: 30_000 },
        ),
        packageInfo.submit(),
      ]);
      expect(
        saved.ok(),
        `ذخیره پکیج ${packageId} با HTTP ${saved.status()}`,
      ).toBe(true);
      await expect
        .poll(async () => (await readPackage()).images ?? [], {
          timeout: 30_000,
          message: `تعداد تصاویر ذخیره‌شده برای پکیج ${packageId}`,
        })
        .toHaveLength(expectedCount);
    });

    await test.step("ارسال درخواست سینک مجدد و بررسی وضعیت همان پکیج", async () => {
      for (const action of ["complete", "approve"] as const) {
        const current = await readPackage();
        if (!current.available_states.some(({ value }) => value === action))
          continue;

        const response =
          action === "complete"
            ? await syncPackageFlowApi.completed.completedRequest(
                authTokenAdmin,
                packageId,
              )
            : await syncPackageFlowApi.approve.approvalRequest(
                authTokenAdmin,
                packageId,
              );
        expect(
          response.ok(),
          `${action} برای پکیج ${packageId} با HTTP ${response.status()}`,
        ).toBe(true);
      }

      const response = await syncPackageFlowApi.sync.syncRequest(
        authTokenAdmin,
        packageId,
      );
      expect(
        response.ok(),
        `سینک مجدد پکیج ${packageId} با HTTP ${response.status()}`,
      ).toBe(true);

      await expect
        .poll(
          async () => {
            const current = await readPackage();
            return (
              current.workflow_state === "synced" && (current.v3_id ?? 0) > 0
            );
          },
          {
            timeout: 240_000,
            intervals: [1_000, 5_000],
            message: `تأیید وضعیت سینک و v3_id پکیج ${packageId}`,
          },
        )
        .toBe(true);
    });
  });
});
