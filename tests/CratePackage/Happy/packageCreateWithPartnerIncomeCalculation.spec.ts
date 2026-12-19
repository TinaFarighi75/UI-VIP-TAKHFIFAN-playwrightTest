import { randomUUID } from "node:crypto";
import { createPackageData } from "../../../test-data/createPackage-data";
import { urls } from "../../../test-data/url-data";
import { vendorMediaData } from "../../../test-data/vendorPicData";
import { test, expect } from "../../../utils/fixtures";

const categoryGroups = [
  { keyword: "رستوران", options: createPackageData.restaurantcategoryName },
  { keyword: "تفریحی", options: createPackageData.recreationalcategoryName },
  { keyword: "زیبایی", options: createPackageData.beautycategoryName },
];

function normalizeDigits(text: string): string {
  return text.replace(/[۰-۹٠-٩]/g, (digit) =>
    String(digit.charCodeAt(0) & 0x0f),
  );
}

test.describe("Happy Package Create E2E LifeCycle & Sync Flow With Partner Income Calculation  @createPackage @HappySenarios @createPackageHappySenarios", () => {
  test.describe.configure({ retries: 0 });
  test.use({ storageState: "playwright/.auth/user.json" });
  test.setTimeout(540_000);

  test.beforeEach(async ({ page }) => {
    await page.goto(urls.urlPanel, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await expect(page).toHaveURL(urls.urlPanel, { timeout: 30000 });
  });

  test("TC08: ایجاد و سینک آگهی با محاسبه درآمد شریک تجاری", async ({
    page,
    createPackageApi,
    syncPackageFlowApi,
    authTokenAdmin,
  }) => {
    const businessId = 100872;
    const price = {
      original: 1_000_000,
      discounted: 800_000,
      commissionPercent: 20,
      taxPercent: 10,
      expectedPartnerIncome: 625_600,
    };
    const packageType = "virtual";
    const suffix = randomUUID().slice(0, 12);
    const name = `آگهی تست خودکار ${suffix}`;

    await test.step("باز کردن فرم ساخت آگهی برای کسب‌وکار هدف", async () => {
      await createPackageApi.button.goToEditBusinessPage(businessId);
      await expect(page).toHaveURL(urls.urlEditBusiness(businessId));
      await createPackageApi.button.openCreatePackageFlow();
      await expect(page).toHaveURL(
        `/panel/app/dashboards/package/create?business=${businessId}`,
        { timeout: 30000 },
      );
      const heading =
        createPackageApi.businessInfo.getCreatePackageHeadingPage();
      await expect(heading).toBeVisible();
      await expect(heading).toHaveText("ایجاد آگهی تخفیف جدید");
    });

    await test.step("بررسی اطلاعات کسب‌وکار و تکمیل اطلاعات آگهی", async () => {
      await expect(
        createPackageApi.businessInfo.getCreatePackageBusinessInfoHeading(),
      ).toBeVisible();
      await createPackageApi.businessInfo.expectBusinessInfoValuesNotEmpty();
      const businessCategory = await createPackageApi.businessInfo
        .getCreatePackageBusinessInfoCategory()
        .inputValue();
      const group = categoryGroups.find(({ keyword }) =>
        businessCategory.includes(keyword),
      );
      if (!group) {
        throw new Error(
          `دسته‌بندی کسب‌وکار در داده تست تعریف نشده است: ${businessCategory}`,
        );
      }

      await createPackageApi.packageInfo.waitForPackageInfoHeadingVisible();
      const categoryField =
        createPackageApi.packageInfo.getCreatePackagePackageInfoCategory();
      await expect(categoryField).toBeEnabled();
      await categoryField.click();
      let categoryName: string | undefined;
      await expect
        .poll(
          async () => {
            const labels = await categoryField
              .locator('option[value]:not([value=""]):not(:disabled)')
              .allTextContents();
            categoryName = group.options.find((option) =>
              labels.some((label) => label.trim() === option),
            );
            return categoryName;
          },
          {
            timeout: 30_000,
            message: `بارگذاری گزینه‌های دسته‌بندی ${businessCategory}`,
          },
        )
        .toBeDefined();
      if (!categoryName) {
        throw new Error(
          `هیچ گزینه‌ای از داده تست برای دسته‌بندی ${businessCategory} پیدا نشد`,
        );
      }
      await createPackageApi.packageInfo.selectPackageInfoCategoryByLabel(
        categoryName,
      );
      await expect(categoryField.locator("option:checked")).toHaveText(
        categoryName,
      );

      await createPackageApi.packageInfo.fillPackageDetails({
        name,
        description: `توضیحات آگهی تست خودکار ${suffix}`,
      });
      await createPackageApi.packageInfo.uploadPictureScenario({
        filePath: vendorMediaData.logo.validLogoPath,
      });
      const newTermIndex =
        await createPackageApi.packageInfo.countTermsOfUseInputs();
      const termText = `هماهنگی پیش از مراجعه الزامی است. کد تست ${suffix}`;
      await createPackageApi.packageInfo.addNewTermOfUse(
        termText,
        newTermIndex,
      );
      await createPackageApi.packageInfo.saveTermOfUse(termText);
    });

    await test.step("محاسبه و بررسی درآمد شریک تجاری", async () => {
      const calculationType =
        createPackageApi.packageInfo.getPriceCalculationType(
          createPackageData.typeName[1],
        );
      await calculationType.check({ timeout: 10_000 });
      await expect(calculationType).toBeChecked();

      const originalPrice = createPackageApi.packageInfo.getOriginalPrice();
      const discountPrice = createPackageApi.packageInfo.getDiscountPrice();
      const commission = createPackageApi.packageInfo.getCommission();
      await originalPrice.fill(String(price.original), { timeout: 10_000 });
      await discountPrice.fill(String(price.discounted), { timeout: 10_000 });
      await commission.fill(String(price.commissionPercent), {
        timeout: 10_000,
      });
      await commission.blur();
      await expect(commission).toHaveValue(String(price.commissionPercent));

      const readAmount = (text: string) =>
        Number(normalizeDigits(text).replace(/[,٬]/g, ""));
      await expect
        .poll(async () => readAmount(await discountPrice.inputValue()))
        .toBe(price.discounted);

      const discountPercentage =
        createPackageApi.packageInfo.getDiscountPercentage();
      const expectedDiscountPercentage =
        ((price.original - price.discounted) * 100) / price.original;
      await expect(discountPercentage).toHaveValue(/\S/);
      await expect
        .poll(
          async () => {
            const value = normalizeDigits(await discountPercentage.inputValue())
              .replace(/[٪%]/g, "")
              .replace("٫", ".")
              .trim();
            return value ? Number(value) : undefined;
          },
          { message: "درصد تخفیف محاسبه‌شده" },
        )
        .toBe(expectedDiscountPercentage);

      const takhfifanIncome =
        (price.discounted * price.commissionPercent) / 100;
      const tax = (takhfifanIncome * price.taxPercent) / 100;
      const results = createPackageApi.packageInfo.getPriceResults();
      const partnerIncome =
        createPackageApi.packageInfo.getCalculatedPartnerIncome();
      const expectedResults = [
        { label: partnerIncome, amount: price.expectedPartnerIncome },
        { label: results.takhfifanIncome, amount: takhfifanIncome },
        { label: results.tax, amount: tax },
      ];
      for (const { label, amount } of expectedResults) {
        await expect(label).toBeVisible();
        await expect
          .poll(async () => {
            const text = normalizeDigits(await label.locator("..").innerText());
            const match = text.match(/(\d[\d,٬]*)\s*ریال/);
            return match ? readAmount(match[1]) : undefined;
          })
          .toBe(amount);
      }
    });

    const packageId =
      await test.step("ثبت آگهی و پیدا کردن شناسه آن", async () => {
        await createPackageApi.packageInfo.submit();
        const createdPackageId = await syncPackageFlowApi.findCreatedPackageId(
          authTokenAdmin,
          businessId,
          packageType,
          name,
        );
        await syncPackageFlowApi.expectCreatedPackageImages(
          authTokenAdmin,
          createdPackageId,
          businessId,
          packageType,
          name,
        );
        return createdPackageId;
      });

    await test.step("سینک همان آگهی و بررسی شناسه نسخه سوم", async () => {
      const result = await syncPackageFlowApi.executeFullSyncFlow(
        authTokenAdmin,
        businessId,
        packageType,
        packageId,
      );
      expect(result.packageId).toBe(packageId);
      expect(result.v3Id).toBeGreaterThan(0);
    });
  });
});
