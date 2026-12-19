import { randomUUID } from "node:crypto";
import { createPackageData } from "../../../test-data/createPackage-data";
import { vendorMediaData } from "../../../test-data/vendorPicData";
import { createPackagePackageInfoElements } from "../../../utils/package/packageInfo/packageInfo-element";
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
      name: string;
      description: string | null;
      images: Array<{ path: string }>;
      usage_conditions: string | null;
      maximum_sellable_quantity: number | string | null;
      dynamic_attributes: { max_sellable_qty_per_user: number | string | null };
      price: number | string;
      discount_price: number | string | null;
      workflow_state: string;
      v3_id: number | null;
      available_states: Array<{ value: string }>;
    };
  };
};

test.describe("Complete editing and re-syncing of the package @editPackage @HappySenarios @editPackageHappySenarios", () => {
  const packageId = process.env.PACKAGE_ID?.trim() || "253551";
  const businessId = process.env.BUSINESS_ID?.trim() || "100872";
  test.describe.configure({ retries: 0 });
  test.setTimeout(360_000);

  test("تغییر اطلاعات و سینک همان پکیج", async ({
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
    const packageInfo = createPackageApi.packageInfo;
    const elements = createPackagePackageInfoElements(page);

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

    await test.step("ویرایش اطلاعات پکیج هدف و بررسی ماندگاری", async () => {
      const before = await readPackage();
      expect(
        before.v3_id,
        `پکیج ${packageId} باید قبلاً سینک شده باشد`,
      ).toBeGreaterThan(0);

      await page.goto(editPath, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(editPath);
      const vendorCategoryField =
        createPackageApi.businessInfo.getCreatePackageBusinessInfoCategory();
      await expect(vendorCategoryField).toHaveValue(/\S/, { timeout: 30_000 });
      const vendorCategory = await vendorCategoryField.inputValue();
      const group = vendorCategoryGroups.find(({ keyword }) =>
        normalizeCategory(vendorCategory).includes(normalizeCategory(keyword)),
      );
      if (!group) {
        throw new Error(
          `برای دسته‌بندی وندور «${vendorCategory}» گروهی در createPackage-data.ts تعریف نشده است`,
        );
      }

      await expect(category).toHaveValue(/\S/, { timeout: 30_000 });
      const oldValue = await category.inputValue();
      const oldLabel = normalizeCategory(
        await category.locator("option:checked").innerText(),
      );
      const alternative = category.locator(
        'option[value]:not([value=""]):not(:disabled):not([hidden])',
      );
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
          const match = options.find(
            (option) =>
              option.value !== oldValue &&
              normalizeCategory(option.label) === expectedLabel,
          );
          if (match) return match.value;
        }
      };
      await expect
        .poll(findAlternative, {
          timeout: 15_000,
          message: `وجود دسته‌بندی متفاوت از گروه «${vendorCategory}» در داده تست`,
        })
        .toBeDefined();
      const newValue = await findAlternative();
      if (!newValue) throw new Error("دسته‌بندی جایگزین پیدا نشد");

      const suffix = randomUUID().slice(0, 8);
      const name = `آگهی ویرایش تست ${suffix}`;
      const description = `توضیحات به‌روز آگهی تست ${suffix}`;
      const term = `هماهنگی پیش از استفاده الزامی است. کد تست ${suffix}`;

      await test.step("تغییر تصویر پیش از ویرایش سایر فیلدها", async () => {
        await expect(
          packageInfo.getCreatePackagePackageInfoName(),
        ).not.toHaveValue(name);
        await expect(
          packageInfo.getCreatePackagePackageInfoDescription(),
        ).not.toHaveText(description);
        const thumbnails = page.locator(
          "div:has(> div > img) > .simple-icon-trash",
        );
        const oldImages = before.images ?? [];
        await expect(thumbnails).toHaveCount(oldImages.length);
        if (oldImages.length > 0) {
          await thumbnails.first().click({ timeout: 10_000 });
          await expect(thumbnails).toHaveCount(oldImages.length - 1);
        }

        await packageInfo.uploadPictureScenario({
          filePath:
            Number(before.price) === 1_100_000
              ? vendorMediaData.logo.validLogoPath
              : vendorMediaData.cover.validCoverPath,
        });
        await expect(thumbnails).toHaveCount(Math.max(1, oldImages.length));
      });


      const dateInputs = [
        elements.createPackagePackageInfoStartDateInput,
        elements.createPackagePackageInfoEndDateInput,
        elements.createPackagePackageInfoCouponUsableFromInput,
        elements.createPackagePackageInfoCouponUsableToInput,
      ];
      const dateValues =
        await test.step("تغییر بازه نمایش و اعتبار تقویمی", async () => {
          const previousDates = await Promise.all(
            dateInputs.map((input) => input.inputValue()),
          );
          const clearDates = async () => {
            const validity = elements.createPackagePackageInfoCouponValidity;
            if (await validity.inputValue()) await validity.selectOption("");
            for (const input of dateInputs) {
              if (!(await input.inputValue())) continue;
              await input
                .locator("..")
                .locator(".simple-icon-close")
                .click({ timeout: 10_000 });
              await expect(input).toHaveValue("");
            }
          };
          const applyDates = async (offset: number) => {
            const now = Date.now();
            const day = 86_400_000;
            const start = new Date(now + offset * day);
            await packageInfo.setDisplaySchedule({
              start,
              end: new Date(now + (offset + 4) * day),
            });
            await packageInfo.setCouponValiditySchedule({
              start,
              end: new Date(now + (offset + 5) * day),
            });
            return Promise.all(dateInputs.map((input) => input.inputValue()));
          };

          await clearDates();
          let dates = await applyDates(1);
          if (dates.some((value, index) => value === previousDates[index])) {
            await clearDates();
            dates = await applyDates(2);
          }
          dates.forEach((value, index) => {
            expect(value).toMatch(/\S/);
            expect(value).not.toBe(previousDates[index]);
          });
          return dates;
        });

      const capacity =
        Math.max(19, Number(before.maximum_sellable_quantity ?? 0)) + 1;
      const customerLimit =
        Number(before.dynamic_attributes?.max_sellable_qty_per_user) === 8
          ? 9
          : 8;
      const originalPrice =
        Number(before.price) === 1_100_000 ? 1_200_000 : 1_100_000;
      const discountPrice =
        Number(before.discount_price) === 850_000 ? 900_000 : 850_000;

      await test.step("تغییر ظرفیت و قیمت", async () => {
        const total = elements.createPackagePackageInfoCapacity;
        const limit = elements.createPackagePackageInfoUserCapacity;
        const customLimit = elements.createPackagePackageInfoUserCapacityInput;
        await total.fill(String(capacity));
        await limit.selectOption({ label: "عدد دلخواه" });
        await customLimit.fill(String(customerLimit));
        await expect(total).toHaveValue(String(capacity));
        await expect(customLimit).toHaveValue(String(customerLimit));

        const pricingMode = packageInfo.getPriceCalculationType(
          createPackageData.typeName[1],
        );
        await pricingMode.check({ timeout: 10_000 });
        await packageInfo.getOriginalPrice().fill(String(originalPrice));
        await packageInfo.getDiscountPrice().fill(String(discountPrice));
        await packageInfo.getDiscountPrice().blur();
        await expect(packageInfo.getCalculatedPartnerIncome()).toBeVisible();
      });

      await category.selectOption(newValue, { timeout: 15_000 });
      await expect(category).toHaveValue(newValue);
      await packageInfo.fillPackageDetails({ name, description });
      await test.step("ثبت شرط استفاده بعد از بارگذاری تصویر", async () => {
        const oldTerm = page
          .locator("li")
          .filter({
            has: page.locator(".simple-icon-trash"),
          })
          .filter({ visible: true })
          .first();
        if (before.usage_conditions?.trim()) {
          await expect(oldTerm).toBeVisible();
          const termsCount = await page
            .locator("li:has(.simple-icon-trash)")
            .count();
          await oldTerm
            .locator(".simple-icon-trash")
            .click({ timeout: 10_000 });
          await expect(page.locator("li:has(.simple-icon-trash)")).toHaveCount(
            termsCount - 1,
          );
        }

        const termInput =
          packageInfo.getCreatePackagePackageInfoTermsOfUseInputBox();
        if (await termInput.isVisible()) {
          await packageInfo.fillPackageInfoTermsOfUseInput(term);
        } else {
          await packageInfo.addNewTermOfUse(term);
        }
        await packageInfo.saveTermOfUse(term);
      });
      await expect(page.getByText(term, { exact: true })).toBeVisible();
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
      const saveResult = await saved.json().catch(() => undefined);
      const saveError = saveResult?.errors ?? saveResult?.error;
      expect(
        saved.ok(),
        `ذخیره پکیج ${packageId} با HTTP ${saved.status()}`,
      ).toBe(true);
      expect(saveError, `پاسخ ثبت پکیج ${packageId}`).toBeFalsy();
      await expect
        .poll(async () => {
          const current = await readPackage();
          return {
            name: current.name,
            descriptionSaved: current.description?.includes(description),
            termSaved: current.usage_conditions?.includes(term),
          };
        }, {
          timeout: 30_000,
          message: `ماندگاری عنوان، توضیحات و شرط استفاده پس از ثبت. پیام API: ${saveResult?.msg ?? saveResult?.message ?? "—"}`,
        })
        .toEqual({ name, descriptionSaved: true, termSaved: true });

      await page.goto(editPath, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(editPath);
      await expect(category).toHaveValue(newValue, { timeout: 30_000 });
      await expect(packageInfo.getCreatePackagePackageInfoName()).toHaveValue(
        name,
      );
      await packageInfo.expectPackageInfoDescriptionText(description);
      await expect(page.getByText(term, { exact: true })).toBeVisible();
      for (const [index, input] of dateInputs.entries()) {
        await expect(input).toHaveValue(dateValues[index]);
      }

      const after = await readPackage();
      expect(after.usage_conditions).toContain(term);
      expect(Number(after.maximum_sellable_quantity)).toBe(capacity);
      expect(Number(after.dynamic_attributes.max_sellable_qty_per_user)).toBe(
        customerLimit,
      );
      expect(Number(after.price)).toBe(originalPrice);
      expect(Number(after.discount_price)).toBe(discountPrice);
      const oldPaths = new Set((before.images ?? []).map(({ path }) => path));
      expect(after.images).toHaveLength(
        Math.max(1, before.images?.length ?? 0),
      );
      expect(after.images.some(({ path }) => !oldPaths.has(path))).toBe(true);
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
