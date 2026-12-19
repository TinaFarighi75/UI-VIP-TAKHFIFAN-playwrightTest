import { randomUUID } from "node:crypto";
import { createPackageData } from "../../../test-data/createPackage-data";
import { createPackagePackageInfoElements } from "../../../utils/package/packageInfo/packageInfo-element";
import { test, expect } from "../../../utils/fixtures";

const packagePage = "/panel/app/dashboards/package";

test.describe("Validation of date range validity for display and coupon @createPackage @NegativeSenarios @createPackageNegativeSenarios", () => {
  test.describe.configure({ retries: 0 });
  test.setTimeout(150_000);
  test.use({ actionTimeout: 15_000 });

  test("رد ثبت آگهی در سه حالت بازه نامعتبر", async ({
    page,
    request,
    createPackageApi,
    authTokenAdmin,
  }) => {
    const businessId = process.env.BUSINESS_ID?.trim() || "100872";
    const packageId = process.env.PACKAGE_ID?.trim();
    expect(businessId).toMatch(/^[1-9]\d*$/);
    const info = createPackageApi.packageInfo;
    const elements = createPackagePackageInfoElements(page);
    const formPath = packageId
      ? `${packagePage}/edit/${packageId}`
      : `${packagePage}/create?business=${businessId}`;

    if (packageId) {
      expect(packageId).toMatch(/^[1-9]\d*$/);
      await page.goto(formPath, { waitUntil: "domcontentloaded" });
    } else {
      await createPackageApi.button.goToEditBusinessPage(businessId);
      await createPackageApi.button.openCreatePackageFlow();
    }

    const name = `آگهی تست تاریخ نامعتبر ${randomUUID().slice(0, 8)}`;
    const prepareForm = async () => {
      await expect(page).toHaveURL(formPath);
      const vendorCategory =
        createPackageApi.businessInfo.getCreatePackageBusinessInfoCategory();
      await expect(vendorCategory).toHaveValue(/\S/, { timeout: 30_000 });

      if (packageId) {
        const response = await request.get(
          `/api/v1/user_panel/package/${packageId}`,
          {
            headers: { Authorization: `Bearer ${authTokenAdmin}` },
          },
        );
        expect(response.ok(), "خواندن اطلاعات پکیج هدف").toBe(true);
        const { data } = await response.json();
        expect(String(data.id)).toBe(packageId);
        expect(String(data.attributes.business.id)).toBe(businessId);
        await expect(info.getCreatePackagePackageInfoName()).toHaveValue(
          data.attributes.name,
        );
      } else {
        const groups = [
          {
            keyword: "رستوران",
            options: createPackageData.restaurantcategoryName,
          },
          {
            keyword: "تفریحی",
            options: createPackageData.recreationalcategoryName,
          },
          { keyword: "زیبایی", options: createPackageData.beautycategoryName },
        ];
        const businessCategory = await vendorCategory.inputValue();
        const group = groups.find(({ keyword }) =>
          businessCategory.includes(keyword),
        );
        if (!group)
          throw new Error(
            `برای دسته‌بندی «${businessCategory}» دادهٔ تست وجود ندارد`,
          );

        const category = info.getCreatePackagePackageInfoCategory();
        let label: string | undefined;
        await expect
          .poll(
            async () => {
              const labels = await category
                .locator("option:not(:disabled)")
                .allTextContents();
              label = group.options.find((option) =>
                labels.some((actual) => actual.trim() === option),
              );
              return label;
            },
            { timeout: 20_000 },
          )
          .toBeDefined();
        if (!label) throw new Error("گزینهٔ دسته‌بندی از دادهٔ تست پیدا نشد");

        await info.selectPackageInfoCategoryByLabel(label);
        await info.fillPackageInfoName(name);
        await info
          .getPriceCalculationType(createPackageData.typeName[0])
          .check();
        await info.getOriginalPrice().fill("1000000");
        await info.getBusinessIncomePerSale().fill("720000");
        await info.getBusinessIncomePerSale().blur();
        await expect(info.getCommission()).toHaveValue(/\S/);
      }

      const clearDates = async (
        inputs: (typeof elements.createPackagePackageInfoStartDateInput)[],
      ) => {
        for (const input of inputs) {
          if (!(await input.inputValue())) continue;
          await input.locator("..").locator(".simple-icon-close").click();
          await expect(input).toHaveValue("");
        }
      };
      const displayFields = [
        elements.createPackagePackageInfoStartDateInput,
        elements.createPackagePackageInfoEndDateInput,
      ];
      const couponFields = [
        elements.createPackagePackageInfoCouponUsableFromInput,
        elements.createPackagePackageInfoCouponUsableToInput,
      ];

      if (await elements.createPackagePackageInfoCouponValidity.inputValue()) {
        await info.selectCouponValidity("");
      }
      await clearDates([...displayFields, ...couponFields]);
    };
    await prepareForm();

    const now = Date.now();
    const day = (offset: number) => new Date(now + offset * 86_400_000);

    await test.step("شروع نمایش بعد از پایان نمایش", async () => {
      await info.setDisplaySchedule({ start: day(5), end: day(2) });
      await info.submit();
      await expect(
        elements.createPackagePackageInfoTheEndOfTheShowBeforeTheshowBeginsErrorToast,
      ).toBeVisible();
      await expect(page).toHaveURL(formPath);
    });

    await test.step("شروع اعتبار کوپن بعد از پایان اعتبار", async () => {
      await page.reload({ waitUntil: "domcontentloaded" });
      await prepareForm();
      await info.setDisplaySchedule({ start: day(1), end: day(5) });
      await info.setCouponValiditySchedule({
        start: day(8),
        end: day(6),
        selectEndFirst: true,
      });
      await info.submit();
      await expect(
        elements.createPackagePackageInfoValidityEndDateIsBeforeValidityStartDateErrorToast,
      ).toBeVisible();
      await expect(page).toHaveURL(formPath);
    });

    await test.step("پایان اعتبار کوپن قبل از پایان نمایش", async () => {
      await page.reload({ waitUntil: "domcontentloaded" });
      await prepareForm();
      await info.setDisplaySchedule({ start: day(1), end: day(5) });
      await info.setCouponValiditySchedule({ start: day(2), end: day(4) });
      await info.submit();
      await expect(
        elements.createPackagePackageInfoExpirationDateBeforeTheEndOfTheScreeningErrorToast,
      ).toBeVisible();
      await expect(page).toHaveURL(formPath);
    });
  });
});
