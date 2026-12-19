import { randomUUID } from "node:crypto";
import { createPackageData } from "../../../test-data/createPackage-data";
import { test, expect } from "../../../utils/fixtures";
import { retryTemporaryGatewayError } from "../../../utils/Base/gatewayRetry";
import { createPackagePackageInfoElements } from "../../../utils/package/packageInfo/packageInfo-element";

const packageApi = "/api/v1/user_panel/package";
const packageListPage = "/panel/app/dashboards/package";

test.describe("Validation of required fields, and package construction and synchronization @createPackage @NegativeSenarios @createPackageNegativeSenarios", () => {
  test.describe.configure({ retries: 0 });
  test.setTimeout(240_000);
  test.use({ actionTimeout: 15_000 });

  test("خطاهای ثبت و جلوگیری از سینک در سه حالت اطلاعات ناقص", async ({
    page,
    request,
    createPackageApi,
    syncPackageFlowApi,
    authTokenAdmin,
  }) => {
    const businessId = Number(process.env.BUSINESS_ID?.trim() || "100872");
    expect(Number.isSafeInteger(businessId) && businessId > 0).toBe(true);
    const name = `آگهی تست اعتبارسنجی ${randomUUID().slice(0, 12)}`;
    const description = "توضیحات تکمیل‌شده برای تست اعتبارسنجی سینک";
    const term = "هماهنگی پیش از مراجعه الزامی است.";
    const info = createPackageApi.packageInfo;
    const elements = createPackagePackageInfoElements(page);
    const headers = { Authorization: `Bearer ${authTokenAdmin}` };
    const creationPath = `/api/v1/user_panel/business/${businessId}/package`;

    const submitInvalidPackage = async (expectedCategoryId: string) => {
      const [response] = await Promise.all([
        page.waitForResponse((response) =>
          new URL(response.url()).pathname === creationPath &&
          response.request().method() === "POST",
        ),
        info.submit(),
      ]);
      const sent = response.request().postDataJSON() as {
        category_id?: string | number;
        price?: string | number;
      };
      const responseHeaders = response.headers();
      const contentType = responseHeaders["content-type"] ?? "";
      const requestId = responseHeaders["x-request-id"] ?? "نامشخص";
      const details = {
        path: creationPath,
        status: response.status(),
        contentType,
        requestId,
        categoryId: sent.category_id,
        price: sent.price,
        ...(contentType.includes("json") && !response.ok()
          ? { error: await response.json() }
          : {}),
      };
      await test.info().attach("پاسخ ثبت نامعتبر", {
        contentType: "application/json",
        body: JSON.stringify(details),
      });
      expect(String(sent.category_id ?? "")).toBe(expectedCategoryId);
      expect(sent.price).toBe("");
      expect(response.status(), `پاسخ اعتبارسنجی نامعتبر: ${JSON.stringify(details)}`)
        .toBeGreaterThanOrEqual(400);
      expect(response.status(), `پاسخ اعتبارسنجی نامعتبر: ${JSON.stringify(details)}`)
        .toBeLessThan(500);
      expect(contentType, `نوع پاسخ اعتبارسنجی، شناسهٔ درخواست ${requestId}`).toContain("json");
      if (expectedCategoryId) {
        expect(JSON.stringify(details.error), `پیام API برای قیمت خالی، شناسهٔ درخواست ${requestId}`)
          .toContain("قیمت نباید خالی باشد");
      }
    };

    await createPackageApi.button.goToEditBusinessPage(businessId);
    await createPackageApi.button.openCreatePackageFlow();
    await expect(page).toHaveURL(
      `${packageListPage}/create?business=${businessId}`,
    );
    const businessCategory =
      createPackageApi.businessInfo.getCreatePackageBusinessInfoCategory();
    await expect(businessCategory).toHaveValue(/\S/, { timeout: 30_000 });

    await test.step("ثبت فرم خالی، سپس فقط عنوان و سپس عنوان با دسته‌بندی", async () => {
      await info.submit();
      await expect(
        elements.createPackagePackageInfoEmptyPackageTitleError,
      ).toBeVisible();

      await page.reload({ waitUntil: "domcontentloaded" });
      await expect(businessCategory).toHaveValue(/\S/, { timeout: 30_000 });
      await info.fillPackageInfoName(name);
      await info.expectPackageInfoNameValue(name);
      const category = info.getCreatePackagePackageInfoCategory();
      await expect(category).toHaveValue("");
      await expect(info.getOriginalPrice()).toHaveValue("");
      await expect(info.getBusinessIncomePerSale()).toHaveValue("");

      await submitInvalidPackage("");
      await expect(elements.createPackagePackageInfoEmptyCategoryErrorToast)
        .toBeVisible({ timeout: 15_000 });
      await expect(page).toHaveURL(`${packageListPage}/create?business=${businessId}`);

      const vendorCategory = await businessCategory.inputValue();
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
      const group = groups.find(({ keyword }) =>
        vendorCategory.includes(keyword),
      );
      if (!group)
        throw new Error(
          `برای دسته‌بندی «${vendorCategory}» دادهٔ تست وجود ندارد`,
        );

      let selectedLabel: string | undefined;
      await expect
        .poll(
          async () => {
            const labels = await category
              .locator("option:not(:disabled)")
              .allTextContents();
            selectedLabel = group.options.find((option) =>
              labels.some((label) => label.trim() === option),
            );
            return selectedLabel;
          },
          { timeout: 20_000 },
        )
        .toBeDefined();
      if (!selectedLabel)
        throw new Error("گزینهٔ دسته‌بندی از دادهٔ تست پیدا نشد");
      await info.selectPackageInfoCategoryByLabel(selectedLabel);
      await expect(category.locator("option:checked")).toHaveText(
        selectedLabel,
      );

      await submitInvalidPackage(await category.inputValue());
      await Promise.all([
        expect(
          elements.createPackagePackageInfoEmptyPriceErrorToast1,
        ).toBeVisible(),
        expect(
          elements.createPackagePackageInfoEmptyPriceErrorToast2,
        ).toBeVisible(),
      ]);
    });

    const packageId =
      await test.step("ثبت پکیج بعد از تکمیل قیمت", async () => {
        const mode = info.getPriceCalculationType(
          createPackageData.typeName[0],
        );
        await mode.check();
        await expect(mode).toBeChecked();
        await info.getOriginalPrice().fill("1000000");
        await info.getBusinessIncomePerSale().fill("720000");
        await info.getBusinessIncomePerSale().blur();
        await expect(info.getCommission()).toHaveValue(/\S/);
        await info.submit();
        await expect(page).toHaveURL(packageListPage, { timeout: 25_000 });

        const list = syncPackageFlowApi.listPackage;
        let id: string | undefined;
        await expect
          .poll(
            async () => {
              const response = await list.packageSearchRequest(
                authTokenAdmin,
                businessId,
                "virtual",
                50,
              );
              expect(response.ok()).toBe(true);
              const { data } = await list.getPackageSearchResponse();
              id = data.find(
                (item) =>
                  item.attributes.name === name &&
                  String(item.attributes.business.id) === String(businessId),
              )?.id;
              return id;
            },
            { timeout: 25_000 },
          )
          .toBeDefined();
        if (!id) throw new Error("شناسهٔ آگهی ثبت‌شده پیدا نشد");
        return id;
      });

    const editPage = `${packageListPage}/edit/${packageId}`;
    const detailApi = `${packageApi}/${packageId}`;
    const openEdit = async () => {
      await page.goto(editPage, { waitUntil: "domcontentloaded" });
      await expect(info.getCreatePackagePackageInfoName()).toHaveValue(name);
    };
    const saveEdit = async () => {
      const [saved] = await Promise.all([
        page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === detailApi &&
            response.request().method() === "PUT",
        ),
        info.submit(),
      ]);
      expect(saved.ok(), `ویرایش آگهی با HTTP ${saved.status()}`).toBe(true);
    };
    const readState = async () => {
      const response = await retryTemporaryGatewayError(() => request.get(detailApi, { headers, timeout: 15_000 }));
      try {
        expect(response.ok()).toBe(true);
        const { data } = await response.json();
        expect(String(data.id)).toBe(packageId);
        return data.attributes as {
          v3_id: number | null;
          workflow_state: string;
          available_states: Array<{ value: string }>;
        };
      } finally {
        await response.dispose();
      }
    };
    const expectSyncBlocked = async (message: string) => {
      for (const action of ["complete", "approve"] as const) {
        const state = await readState();
        if (!state.available_states.some(({ value }) => value === action))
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
        expect(response.ok(), `مرحله ${action}: ${await response.text()}`).toBe(
          true,
        );
      }

      await page.goto(packageListPage, { waitUntil: "domcontentloaded" });
      const row = page
        .locator(".rt-tr")
        .filter({ has: page.locator(`a[href="${editPage}"]`) });
      const stateControl = row
        .locator("select")
        .filter({ has: page.locator('option[value="sync"]') });
      await expect(stateControl).toBeEnabled({ timeout: 20_000 });
      const [syncResponse] = await Promise.all([
        page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === `${detailApi}/update_state` &&
            response.request().method() === "POST",
        ),
        stateControl.selectOption("sync"),
      ]);
      await expect(page.getByText(message, { exact: true })).toBeVisible();
      expect(await syncResponse.text()).toContain(message);
      const state = await readState();
      expect(state.v3_id).toBeNull();
      expect(state.workflow_state).not.toBe("synced");
    };

    const validation = "قبل از سینک، این فیلدها باید تکمیل شوند: ";
    await test.step("سینک بدون توضیحات و شرایط استفاده", async () => {
      await expectSyncBlocked(`${validation}توضیحات، شرایط استفاده`);
    });

    await test.step("سینک با توضیحات و بدون شرایط استفاده", async () => {
      await openEdit();
      await info.fillPackageInfoDescription(description);
      await info.expectPackageInfoDescriptionText(description);
      await saveEdit();
      await expectSyncBlocked(`${validation}شرایط استفاده`);
    });

    await test.step("سینک با شرایط استفاده و بدون توضیحات", async () => {
      await openEdit();
      await info.expectPackageInfoDescriptionText(description);
      await info.clearPackageInfoDescription();
      await info.expectPackageInfoDescriptionEmpty();
      await info.addNewTermOfUse(term);
      await info.saveTermOfUse(term);
      await info.expectPackageInfoDescriptionEmpty();
      await saveEdit();
      await expectSyncBlocked(`${validation}توضیحات`);
    });
  });
});
