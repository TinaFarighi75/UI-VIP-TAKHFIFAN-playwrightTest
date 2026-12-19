import { createPackageData } from "../../../test-data/createPackage-data";
import { test, expect } from "../../../utils/fixtures";
import { retryTemporaryGatewayError } from "../../../utils/Base/gatewayRetry";

const vendorCategoryGroups = [
  { keyword: "رستوران", options: createPackageData.restaurantcategoryName },
  { keyword: "تفریحی", options: createPackageData.recreationalcategoryName },
  { keyword: "زیبایی", options: createPackageData.beautycategoryName },
];

function normalizeCategory(label: string): string {
  return label
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/آ/g, "ا")
    .replace(/[\s\u200c]+/g, " ")
    .trim();
}

type PackageDetails = {
  data: {
    id: string;
    attributes: {
      business: { id: number | string };
      service: { id: number | string } | null;
      workflow_state: string;
      v3_id: number | null;
      available_states: Array<{ value: string }>;
    };
  };
};

test.describe("Edit category and re-sync package @editPackage @HappySenarios @editPackageHappySenarios", () => {
  const packageId = process.env.PACKAGE_ID?.trim() || "253551";
  const businessId = process.env.BUSINESS_ID?.trim() || "100872";
  test.describe.configure({ retries: 0 });
  test.setTimeout(360_000);

  test("تغییر دسته‌بندی و سینک همان پکیج", async ({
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
    const category = page.locator("select#category");

    const readPackage = async () => {
      const response = await retryTemporaryGatewayError(() => request.get(detailPath, {
        headers: { Authorization: `Bearer ${authTokenAdmin}` },
        timeout: 15_000,
      }));
      try {
        expect(response.ok(), `خواندن پکیج ${packageId} با HTTP ${response.status()}`)
          .toBe(true);
        const { data } = (await response.json()) as PackageDetails;
        expect(String(data.id)).toBe(packageId);
        expect(String(data.attributes.business.id), "پکیج باید متعلق به کسب‌وکار ورودی باشد")
          .toBe(businessId);
        return data.attributes;
      } finally {
        await response.dispose();
      }
    };

    await test.step("باز کردن پکیج هدف و ذخیره دسته‌بندی متفاوت", async () => {
      const before = await readPackage();
      expect(before.v3_id, `پکیج ${packageId} باید قبلاً سینک شده باشد`)
        .toBeGreaterThan(0);

      await page.goto(editPath, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(editPath);
      const vendorCategoryField = createPackageApi.businessInfo.getCreatePackageBusinessInfoCategory();
      await expect(vendorCategoryField).toHaveValue(/\S/, { timeout: 30_000 });
      const vendorCategory = await vendorCategoryField.inputValue();
      const group = vendorCategoryGroups.find(({ keyword }) =>
        normalizeCategory(vendorCategory).includes(normalizeCategory(keyword)),
      );
      if (!group) {
        throw new Error(`برای دسته‌بندی وندور «${vendorCategory}» گروهی در createPackage-data.ts تعریف نشده است`);
      }

      await expect(category).toHaveValue(/\S/, { timeout: 30_000 });
      const oldValue = await category.inputValue();
      const oldLabel = normalizeCategory(await category.locator("option:checked").innerText());
      const alternative = category
        .locator('option[value]:not([value=""]):not(:disabled):not([hidden])');
      const findAlternative = async () => {
        const options = await alternative.evaluateAll((items) =>
          items.map((item) => {
            const option = item as HTMLOptionElement;
            return { value: option.value, label: option.label };
          }),
        );
        for (const label of group.options) {
          const expectedLabel = normalizeCategory(label);
          if (expectedLabel === oldLabel) continue;
          const match = options.find((option) =>
            option.value !== oldValue && normalizeCategory(option.label) === expectedLabel,
          );
          if (match) return match.value;
        }
      };
      await expect.poll(findAlternative, {
        timeout: 15_000,
        message: `وجود دسته‌بندی متفاوت از گروه «${vendorCategory}» در داده تست`,
      }).toBeDefined();
      const newValue = await findAlternative();
      if (!newValue) throw new Error("دسته‌بندی جایگزین پیدا نشد");

      await category.selectOption(newValue, { timeout: 15_000 });
      await expect(category).toHaveValue(newValue);

      const [saved] = await Promise.all([
        page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === detailPath &&
            response.request().method() === "PUT",
          { timeout: 30_000 },
        ),
        createPackageApi.packageInfo.submit(),
      ]);
      expect(saved.ok(), `ذخیره پکیج ${packageId} با HTTP ${saved.status()}`).toBe(true);
      await expect.poll(async () => String((await readPackage()).service?.id ?? ""), {
        timeout: 45_000,
        message: `ماندگاری دسته‌بندی جدید پکیج ${packageId} در API`,
      }).toBe(newValue);

      await page.goto(editPath, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(editPath);
      await expect(category).toHaveValue(newValue, { timeout: 30_000 });
    });

    await test.step("ارسال درخواست سینک مجدد و بررسی وضعیت همان پکیج", async () => {
      for (const action of ["complete", "approve"] as const) {
        const current = await readPackage();
        if (!current.available_states.some(({ value }) => value === action)) continue;

        const response = action === "complete"
          ? await syncPackageFlowApi.completed.completedRequest(authTokenAdmin, packageId)
          : await syncPackageFlowApi.approve.approvalRequest(authTokenAdmin, packageId);
        expect(response.ok(), `${action} برای پکیج ${packageId} با HTTP ${response.status()}`)
          .toBe(true);
      }

      const response = await syncPackageFlowApi.sync.syncRequest(authTokenAdmin, packageId);
      expect(response.ok(), `سینک مجدد پکیج ${packageId} با HTTP ${response.status()}${response.ok() ? "" : `: ${(await response.text()).slice(0, 500)}`}`)
        .toBe(true);

      await expect.poll(async () => {
        const current = await readPackage();
        return current.workflow_state === "synced" && (current.v3_id ?? 0) > 0;
      }, {
        timeout: 240_000,
        intervals: [1_000, 5_000],
        message: `تأیید وضعیت سینک و v3_id پکیج ${packageId}`,
      }).toBe(true);
    });
  });
});
