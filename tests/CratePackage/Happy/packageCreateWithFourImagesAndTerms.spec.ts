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

test.describe("Happy Package Create E2E LifeCycle & Sync Flow With Four Images and Four Terms of Use  @createPackage @HappySenarios @createPackageHappySenarios", () => {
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

  test("TC09: ایجاد و سینک آگهی با چهار تصویر و چهار شرط استفاده", async ({
    page,
    createPackageApi,
    syncPackageFlowApi,
    authTokenAdmin,
  }) => {
    const businessId = 100872;
    const price = {
      original: 1000000,
      businessIncome: 720000,
      expected: {
        discountPrice: 921000,
        takhfifanIncome: 184000,
        tax: 18400,
      },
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
    });

    await test.step("افزودن چهار تصویر و چهار شرط استفاده", async () => {
      const { validLogoPath } = vendorMediaData.logo;
      const { validCoverPath } = vendorMediaData.cover;
      const imagePaths = [validLogoPath, validCoverPath, validLogoPath, validCoverPath];
      for (const filePath of imagePaths) {
        await createPackageApi.packageInfo.uploadPictureScenario({ filePath });
      }

      const terms = [
        `هماهنگی پیش از مراجعه الزامی است. کد تست ${suffix}`,
        `ارائه کوپن هنگام مراجعه الزامی است. کد تست ${suffix}`,
        `هر کوپن برای یک نفر قابل استفاده است. کد تست ${suffix}`,
        `استفاده از کوپن در ساعات کاری امکان‌پذیر است. کد تست ${suffix}`,
      ];
      const [firstTerm, ...remainingTerms] = terms;
      await createPackageApi.packageInfo.addNewTermOfUse(firstTerm);
      await createPackageApi.packageInfo.saveTermOfUse(firstTerm);
      for (const term of remainingTerms) {
        const input = createPackageApi.packageInfo.getCreatePackagePackageInfoTermsOfUseInputBox();
        await expect(input).toHaveValue("");
        await createPackageApi.packageInfo.fillPackageInfoTermsOfUseInput(term);
        await createPackageApi.packageInfo.saveTermOfUse(term);
      }
      for (const term of terms) {
        await expect(page.getByText(term, { exact: true })).toBeVisible();
      }
    });

    await test.step("ورود قیمت و بررسی نتیجه محاسبات", async () => {
      const calculationType =
        createPackageApi.packageInfo.getPriceCalculationType(
          createPackageData.typeName[0],
        );
      await expect(calculationType).toBeVisible();
      await calculationType.check({ timeout: 5_000 });
      await expect(calculationType).toBeChecked();
      await createPackageApi.packageInfo
        .getOriginalPrice()
        .fill(String(price.original));
      await createPackageApi.packageInfo
        .getBusinessIncomePerSale()
        .fill(String(price.businessIncome));
      await createPackageApi.packageInfo.getBusinessIncomePerSale().blur();

      const commission = createPackageApi.packageInfo.getCommission();
      await expect(commission).toHaveValue(/\S/);
      await expect(commission).toBeEditable();

      for (const [result, label] of Object.entries(
        createPackageApi.packageInfo.getPriceResults(),
      )) {
        const expected = price.expected[result as keyof typeof price.expected];
        await expect(label).toBeVisible();
        await expect
          .poll(
            async () => {
              const text = normalizeDigits(
                await label.locator("..").innerText(),
              );
              return (text.match(/\d[\d,٬]*(?:[.٫]\d+)?/g) ?? []).map((value) =>
                Number(value.replace(/[,٬]/g, "").replace("٫", ".")),
              );
            },
            { message: `مبلغ محاسبه‌شده برای ${result}` },
          )
          .toContain(expected);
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
          4,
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
