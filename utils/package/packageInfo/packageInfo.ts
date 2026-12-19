import { expect, type Locator, type Page } from "@playwright/test";
import { createPackagePackageInfoElements } from "./packageInfo-element";
import type { CreatePackagePackageInfoElements } from "./packageInfo-type";

export class CreatePackagePackageInfo {
  private readonly page: Page;
  private readonly createPackagePackageInfo: CreatePackagePackageInfoElements;

  constructor(page: Page) {
    this.page = page;
    this.createPackagePackageInfo = createPackagePackageInfoElements(page);
  }

  //---------------------------ELEMENTS---------------------------------------

  //-----------------------------SELECT CATEGORY---------------------------

  getCreatePackagePackageInfoHeading(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoHeading;
  }

  getCreatePackagePackageInfoCategory(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoCategory;
  }

  getCreatePackagePackageInfoCategoryOptionByText(
    categoryName: string,
  ): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoCategoryOptionByText(
      categoryName,
    );
  }

  getCreatePackagePackageInfoCategoryOptionByValue(
    categoryValue: string,
  ): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoCategoryOptionByValue(
      categoryValue,
    );
  }

  //-----------------------------NAME AND DESCRIPTION---------------------------

  getCreatePackagePackageInfoName(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoName;
  }

  getCreatePackagePackageInfoDescription(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoDescription;
  }

  //-----------------------------PICTURES--------------------------

  getCreatePackagePackageInfoPicDescription(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoPicDescription;
  }

  getCreatePackagePackageInfoPicSelect(index?: number): Locator {
    if (index !== undefined) {
      return this.createPackagePackageInfo.createPackagePackageInfoPicSelectByIndex(
        index,
      );
    }
    return this.createPackagePackageInfo.createPackagePackageInfoPicSelect;
  }

  //-----------------------------TERMS OF USE--------------------------

  getCreatePackagePackageInfoTermsOfUseHeading(): Locator {
    return this.createPackagePackageInfo
      .createPackagePackageInfoTermsOfUseHeading;
  }

  getCreatePackagePackageInfoTermsOfUsePageButton(): Locator {
    return this.createPackagePackageInfo
      .createPackagePackageInfoTermsOfUsepageButton;
  }

  getCreatePackagePackageInfoTermsOfUseInputBox(index?: number): Locator {
    if (index !== undefined) {
      return this.createPackagePackageInfo.createPackagePackageInfoTermsOfUseInputBox.nth(
        index,
      );
    }
    return this.createPackagePackageInfo.createPackagePackageInfoTermsOfUseInputBox.first();
  }

  getCreatePackagePackageInfoTermsOfUseTrashByIndex(index: number): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoTermsOfUseTrashByIndex(
      index,
    );
  }

  countTermsOfUseInputs(): Promise<number> {
    return this.createPackagePackageInfo.createPackagePackageInfoTermsOfUseInputBox.count();
  }

  getPriceCalculationType(typeName: string): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoPriceTypeName(
      typeName,
    );
  }

  getOriginalPrice(): Locator {
    return this.createPackagePackageInfo.createPackageInfoOriginalPackage;
  }

  getDiscountPrice(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoPricePriceByDiscount;
  }

  getDiscountPercentage(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoPricePercentage;
  }

  getCalculatedPartnerIncome(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoVendorIncomeFromEachSale;
  }

  getCalculatedCommission(): Locator {
    return this.page.getByText("میزان کمیسیون", { exact: true });
  }

  getBusinessIncomePerSale(): Locator {
    return this.createPackagePackageInfo
      .createPackagePackageInfoBusinessIncomeFromEachSale;
  }

  getCommission(): Locator {
    return this.createPackagePackageInfo.createPackagePackageInfoDiscountAmount;
  }

  getPriceResults() {
    const elements = this.createPackagePackageInfo;
    return {
      discountPrice:
        elements.createPackagePackageInfoPriceCommissionPriceByDiscount,
      takhfifanIncome:
        elements.createPackagePackageInfoPriceCommissionPriceTakhfifanIncome,
      tax: elements.createPackagePackageInfoPriceCommissionTax,
    };
  }

  async submit(): Promise<void> {
    await this.page
      .locator('button[type="submit"].btn-submit')
      .and(this.page.getByRole("button", { name: "ثبت", exact: true }))
      .click();
  }

  async setDisplaySchedule(schedule: { start: Date; end: Date }): Promise<void> {
    const elements = this.createPackagePackageInfo;
    await this.selectCalendarDate(
      elements.createPackagePackageInfoStartDateInput,
      schedule.start,
    );
    await elements.createPackagePackageInfoStartTimeInput.fill("09:00", {
      timeout: 10_000,
    });
    await this.selectCalendarDate(
      elements.createPackagePackageInfoEndDateInput,
      schedule.end,
    );
    await elements.createPackagePackageInfoEndTimeInput.fill("18:00", {
      timeout: 10_000,
    });
    await expect(elements.createPackagePackageInfoStartTimeInput).toHaveValue("09:00");
    await expect(elements.createPackagePackageInfoEndTimeInput).toHaveValue("18:00");
  }

  async setCouponValiditySchedule(schedule: {
    start: Date;
    end: Date;
    selectEndFirst?: boolean;
  }): Promise<void> {
    const elements = this.createPackagePackageInfo;
    const endInput = elements.createPackagePackageInfoCouponUsableToInput;
    if (schedule.selectEndFirst) {
      await this.selectCalendarDate(endInput, schedule.end);
    }
    await this.selectCalendarDate(
      elements.createPackagePackageInfoCouponUsableFromInput,
      schedule.start,
    );
    await elements.createPackagePackageInfoCouponUsableFromTimeInput.fill("09:00", {
      timeout: 10_000,
    });
    if (!schedule.selectEndFirst) {
      await this.selectCalendarDate(endInput, schedule.end);
    }
    await elements.createPackagePackageInfoCouponUsableToTimeInput.fill("18:00", {
      timeout: 10_000,
    });
    await expect(elements.createPackagePackageInfoCouponUsableFromTimeInput)
      .toHaveValue("09:00");
    await expect(elements.createPackagePackageInfoCouponUsableToTimeInput)
      .toHaveValue("18:00");
    await expect(elements.createPackagePackageInfoCouponValidity).toHaveValue("");
  }

  private async selectCalendarDate(input: Locator, date: Date): Promise<void> {
    const formatted = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
    const expectedValue = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).format(date);
    await input.focus({ timeout: 10_000 });
    const calendar = input
      .locator("xpath=ancestor::div[contains(concat(' ', normalize-space(@class), ' '), ' DatePicker ')][1]")
      .getByRole("grid");
    await expect(calendar).toBeVisible();
    const day = calendar.getByRole("gridcell", {
      name: new RegExp(`, ${formatted}$`),
    });
    if (await day.count() === 0) {
      await calendar.getByRole("button", { name: "ماه بعد", exact: true })
        .click({ timeout: 10_000 });
    }
    await expect(async () => {
      if (await input.inputValue() !== expectedValue) {
        await input.focus({ timeout: 3_000 });
        await day.click({ timeout: 3_000 });
      }
      await expect(input).toHaveValue(expectedValue, { timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
    if (await calendar.isVisible()) {
      await this.page.getByRole("main").getByRole("heading", { level: 1 })
        .click({ timeout: 10_000 });
    }
    await expect(calendar).toBeHidden();
  }

  async selectCouponValidity(value: string): Promise<void> {
    const validity = this.createPackagePackageInfo.createPackagePackageInfoCouponValidity;
    await expect(validity).toBeEnabled();
    await validity.selectOption({ value }, { timeout: 10_000 });
    await expect(validity).toHaveValue(value);
  }

  async setCapacityAndOrder(settings: {
    displayOrder: number;
    totalCapacity: number;
    perCustomer: number;
    useCustomLimit?: boolean;
  }): Promise<void> {
    const elements = this.createPackagePackageInfo;
    const order = elements.createPackagePackageInfoSort;
    const capacity = elements.createPackagePackageInfoCapacity;
    const perCustomer = elements.createPackagePackageInfoUserCapacity;
    const expectedOrder = String(settings.displayOrder);
    const expectedCapacity = String(settings.totalCapacity);
    const expectedLimit = String(settings.perCustomer);
    const limitLabel = settings.useCustomLimit ? "عدد دلخواه" : expectedLimit;

    await expect(elements.createPackagePackageInfoCapacityHeading).toBeVisible();
    await order.fill(expectedOrder, { timeout: 10_000 });
    await capacity.fill(expectedCapacity, { timeout: 10_000 });
    await perCustomer.selectOption({ label: limitLabel }, { timeout: 10_000 });
    if (settings.useCustomLimit) {
      const customLimit = elements.createPackagePackageInfoUserCapacityInput;
      await customLimit.fill(expectedLimit, { timeout: 10_000 });
      await expect(customLimit).toHaveValue(expectedLimit);
    }
    await expect(order).toHaveValue(expectedOrder);
    await expect(capacity).toHaveValue(expectedCapacity);
    await expect(perCustomer.locator("option:checked")).toHaveText(limitLabel);
  }

  //---------------------------ACTIONS----------------------------------------

  //-----------------------------SELECT CATEGORY---------------------------

  async clickPackageInfoCategory(): Promise<void> {
    await this.getCreatePackagePackageInfoCategory().click();
  }

  async selectPackageInfoCategoryByValue(categoryValue: string): Promise<void> {
    await this.getCreatePackagePackageInfoCategory().selectOption(
      categoryValue,
    );
  }

  async selectPackageInfoCategoryByLabel(categoryName: string): Promise<void> {
    await this.getCreatePackagePackageInfoCategory().selectOption({
      label: categoryName,
    });
  }

  //-----------------------------NAME AND DESCRIPTION---------------------------

  async fillPackageInfoName(name: string): Promise<void> {
    await this.getCreatePackagePackageInfoName().fill(name);
  }

  async fillPackageInfoDescription(description: string): Promise<void> {
    const editor = this.getCreatePackagePackageInfoDescription();
    await editor.click();
    await editor.fill(description);
  }

  async clearPackageInfoName(): Promise<void> {
    await this.getCreatePackagePackageInfoName().clear();
  }

  async clearPackageInfoDescription(): Promise<void> {
    const editor = this.getCreatePackagePackageInfoDescription();
    await expect(async () => {
      await editor.focus({ timeout: 3_000 });
      await editor.press("ControlOrMeta+a", { timeout: 3_000 });
      await editor.press("Backspace", { timeout: 3_000 });
      await expect(editor).toHaveText(/^\s*$/, { timeout: 2_000 });
    }).toPass({ timeout: 12_000 });
  }

  //-----------------------------PICTURES--------------------------

  async uploadPackageInfoPic(filePath: string, index?: number): Promise<void> {
    await this.getCreatePackagePackageInfoPicSelect(index).setInputFiles(
      filePath,
      { timeout: 15_000 },
    );
    const cropDialog = this.page.getByRole("dialog").filter({
      has: this.page.getByRole("button", { name: "ذخیره", exact: true }),
    });
    await cropDialog.getByRole("button", { name: "ذخیره", exact: true }).click({
      timeout: 15_000,
    });
    await expect(cropDialog).toBeHidden({ timeout: 15_000 });
  }

  //-----------------------------TERMS OF USE--------------------------

  async clickPackageInfoTermsOfUseAddButton(): Promise<void> {
    await this.getCreatePackagePackageInfoTermsOfUsePageButton().click();
  }

  async fillPackageInfoTermsOfUseInput(
    termText: string,
    index?: number,
  ): Promise<void> {
    const input = this.getCreatePackagePackageInfoTermsOfUseInputBox(index);
    await input.click();
    await input.fill(termText);
  }

  async clearPackageInfoTermsOfUseInput(index?: number): Promise<void> {
    const input = this.getCreatePackagePackageInfoTermsOfUseInputBox(index);
    await input.click();
    await input.clear();
  }

  async clickPackageInfoTermsOfUseTrashByIndex(index: number): Promise<void> {
    await this.getCreatePackagePackageInfoTermsOfUseTrashByIndex(index).click();
  }

  //---------------------------WAITS------------------------------------------

  //-----------------------------SELECT CATEGORY---------------------------

  async waitForPackageInfoHeadingVisible(): Promise<void> {
    await this.getCreatePackagePackageInfoHeading().waitFor({
      state: "visible",
    });
  }

  async waitForPackageInfoCategoryVisible(): Promise<void> {
    await this.getCreatePackagePackageInfoCategory().waitFor({
      state: "visible",
    });
  }

  //-----------------------------NAME AND DESCRIPTION---------------------------

  async waitForPackageInfoNameVisible(): Promise<void> {
    await this.getCreatePackagePackageInfoName().waitFor({
      state: "visible",
    });
  }

  async waitForPackageInfoDescriptionVisible(): Promise<void> {
    await this.getCreatePackagePackageInfoDescription().waitFor({
      state: "visible",
    });
  }

  //-----------------------------PICTURES--------------------------

  async waitForPackageInfoPicSelectVisible(index?: number): Promise<void> {
    const uploader = this.getCreatePackagePackageInfoPicSelect(index);
    await uploader.scrollIntoViewIfNeeded();
    await uploader.waitFor({
      state: "visible",
    });
  }

  async waitForPackageInfoPicDescriptionVisible(): Promise<void> {
    await this.getCreatePackagePackageInfoPicDescription().waitFor({
      state: "visible",
    });
  }

  //-----------------------------TERMS OF USE--------------------------

  async waitForPackageInfoTermsOfUseHeadingVisible(): Promise<void> {
    await this.getCreatePackagePackageInfoTermsOfUseHeading().waitFor({
      state: "visible",
    });
  }

  async waitForPackageInfoTermsOfUseAddButtonVisible(): Promise<void> {
    await this.getCreatePackagePackageInfoTermsOfUsePageButton().waitFor({
      state: "visible",
    });
  }

  async waitForPackageInfoTermsOfUseInputBoxVisible(
    index?: number,
  ): Promise<void> {
    await this.getCreatePackagePackageInfoTermsOfUseInputBox(index).waitFor({
      state: "visible",
    });
  }

  async waitForPackageInfoTermsOfUseTrashVisible(index: number): Promise<void> {
    await this.getCreatePackagePackageInfoTermsOfUseTrashByIndex(index).waitFor(
      {
        state: "visible",
      },
    );
  }

  //---------------------------ASSERTIONS-------------------------------------

  //-----------------------------SELECT CATEGORY---------------------------

  async expectPackageInfoCategoryNotEmpty(): Promise<void> {
    await expect(this.getCreatePackagePackageInfoCategory()).not.toHaveValue(
      "",
    );
  }

  async expectPackageInfoCategoryValue(categoryValue: string): Promise<void> {
    await expect(this.getCreatePackagePackageInfoCategory()).toHaveValue(
      categoryValue,
    );
  }

  async expectPackageInfoCategoryDisabled(): Promise<void> {
    await expect(this.getCreatePackagePackageInfoCategory()).toBeDisabled();
  }

  async expectPackageInfoCategoryEnabled(): Promise<void> {
    await expect(this.getCreatePackagePackageInfoCategory()).toBeEnabled();
  }

  //-----------------------------NAME AND DESCRIPTION---------------------------

  /**
   * بررسی خالی بودن فیلد Name در ابتدا
   */
  async expectPackageInfoNameEmpty(): Promise<void> {
    await expect(this.getCreatePackagePackageInfoName()).toHaveValue("");
  }

  /**
   * بررسی پر بودن فیلد Name
   */
  async expectPackageInfoNameNotEmpty(): Promise<void> {
    await expect(this.getCreatePackagePackageInfoName()).not.toHaveValue("");
  }

  /**
   * بررسی مقدار اختصاص‌یافته به Name
   */
  async expectPackageInfoNameValue(expectedName: string): Promise<void> {
    await expect(this.getCreatePackagePackageInfoName()).toHaveValue(
      expectedName,
    );
  }

  /**
   * بررسی خالی بودن تگ p در توضیحات ادیتور در ابتدا
   */
  async expectPackageInfoDescriptionEmpty(): Promise<void> {
    const editor = this.getCreatePackagePackageInfoDescription();
    await expect(editor.locator("p")).toHaveText(/^\s*$/);
  }

  /**
   * بررسی قرار گرفتن مقدار توضیحات درون تگ p
   */
  async expectPackageInfoDescriptionText(expectedText: string): Promise<void> {
    const paragraph =
      this.getCreatePackagePackageInfoDescription().locator("p");
    await expect(paragraph).toHaveText(expectedText);
  }

  /**
   * بررسی پر بودن توضیحات درون تگ p
   */
  async expectPackageInfoDescriptionNotEmpty(): Promise<void> {
    const paragraph =
      this.getCreatePackagePackageInfoDescription().locator("p");
    await expect(paragraph).not.toHaveText(/^\s*$/);
  }

  //-----------------------------PICTURES--------------------------

  async expectPackageInfoPicSelectVisible(index?: number): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoPicSelect(index),
    ).toBeVisible();
  }

  /**
   * بررسی نمایش داده شدن متن توضیحات/راهنمای تصویر
   */
  async expectPackageInfoPicDescriptionVisible(): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoPicDescription(),
    ).toBeVisible();
  }

  /**
   * بررسی متن توضیحات تصویر (در صورت نیاز به بررسی متن دقیق)
   */
  async expectPackageInfoPicDescriptionText(
    expectedText: string,
  ): Promise<void> {
    await expect(this.getCreatePackagePackageInfoPicDescription()).toHaveText(
      expectedText,
    );
  }

  /**
   * بررسی این که آیا بخشی از متن مورد نظر در توضیحات تصویر وجود دارد یا خیر
   */
  async expectPackageInfoPicDescriptionContainsText(
    expectedText: string,
  ): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoPicDescription(),
    ).toContainText(expectedText);
  }

  //-----------------------------TERMS OF USE--------------------------

  async expectPackageInfoTermsOfUseHeadingVisible(): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoTermsOfUseHeading(),
    ).toBeVisible();
  }

  async expectPackageInfoTermsOfUseAddButtonVisible(): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoTermsOfUsePageButton(),
    ).toBeVisible();
  }

  async expectPackageInfoTermsOfUseInputBoxVisible(
    index?: number,
  ): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoTermsOfUseInputBox(index),
    ).toBeVisible();
  }

  async expectPackageInfoTermsOfUseInputEmpty(index?: number): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoTermsOfUseInputBox(index),
    ).toHaveValue("");
  }

  async expectPackageInfoTermsOfUseInputValue(
    expectedText: string,
    index?: number,
  ): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoTermsOfUseInputBox(index),
    ).toHaveValue(expectedText);
  }

  async expectPackageInfoTermsOfUseTrashVisible(index: number): Promise<void> {
    await expect(
      this.getCreatePackagePackageInfoTermsOfUseTrashByIndex(index),
    ).toBeVisible();
  }

  async expectPackageInfoTermsOfUseInputsCount(count: number): Promise<void> {
    await expect(
      this.createPackagePackageInfo.createPackagePackageInfoTermsOfUseInputBox,
    ).toHaveCount(count);
  }

  //---------------------------FLOWS (SCENARIOS)------------------------------

  //-----------------------------SELECT CATEGORY---------------------------

  async selectCategoryFromData(params: {
    categoryName?: string;
    categoryValue?: string;
  }): Promise<void> {
    await this.waitForPackageInfoCategoryVisible();
    await this.clickPackageInfoCategory();

    if (params.categoryValue) {
      await this.selectPackageInfoCategoryByValue(params.categoryValue);
    } else if (params.categoryName) {
      await this.selectPackageInfoCategoryByLabel(params.categoryName);
    } else {
      throw new Error(
        "حداقل یکی از مقادیر categoryName یا categoryValue باید ارسال شود.",
      );
    }
  }

  //-----------------------------NAME AND DESCRIPTION---------------------------

  /**
   * اعتبارسنجی وضعیت اولیه Name و Description (خالی بودن)
   */
  async expectInitialPackageInfoFormEmpty(): Promise<void> {
    await this.expectPackageInfoNameEmpty();
    await this.expectPackageInfoDescriptionEmpty();
  }

  /**
   * پر کردن Name و Description و بررسی مقادیر آن‌ها
   */
  async fillPackageDetails(params: {
    name: string;
    description: string;
  }): Promise<void> {
    await this.waitForPackageInfoNameVisible();
    await this.fillPackageInfoName(params.name);
    await this.expectPackageInfoNameValue(params.name);

    await this.waitForPackageInfoDescriptionVisible();
    await this.fillPackageInfoDescription(params.description);
    await this.expectPackageInfoDescriptionText(params.description);
  }

  //-----------------------------PICTURES--------------------------

  /**
   * سناریوی بررسی نمایش توضیحات و آپلود تصویر (با ایندکس اختیاری)
   */
  async uploadPictureScenario(params: {
    filePath: string;
    index?: number;
    expectedDescriptionText?: string;
  }): Promise<void> {
    await this.waitForPackageInfoPicDescriptionVisible();
    await this.expectPackageInfoPicDescriptionVisible();

    if (params.expectedDescriptionText) {
      await this.expectPackageInfoPicDescriptionContainsText(
        params.expectedDescriptionText,
      );
    }

    await this.uploadPackageInfoPic(params.filePath, params.index);
  }

  //-----------------------------TERMS OF USE--------------------------

  /**
   * افزودن یک شرط استفاده جدید و نوشتن متن در آن
   */
  async addNewTermOfUse(termText: string, targetIndex?: number): Promise<void> {
    await this.waitForPackageInfoTermsOfUseAddButtonVisible();
    await this.clickPackageInfoTermsOfUseAddButton();

    await this.waitForPackageInfoTermsOfUseInputBoxVisible(targetIndex);
    await this.fillPackageInfoTermsOfUseInput(termText, targetIndex);
    await this.expectPackageInfoTermsOfUseInputValue(termText, targetIndex);
  }

  async saveTermOfUse(termText: string): Promise<void> {
    await this.page
      .locator('button[type="button"].usage-btn')
      .and(this.page.getByRole("button", { name: "ثبت", exact: true }))
      .click();
    await expect(this.page.getByText(termText, { exact: true })).toBeVisible();
  }

  /**
   * اضافه کردن گروهی از شرایط استفاده
   */
  async addMultipleTermsOfUse(terms: string[]): Promise<void> {
    for (let i = 0; i < terms.length; i++) {
      await this.addNewTermOfUse(terms[i], i);
    }
  }

  /**
   * حذف یک شرط استفاده بر اساس شماره ردیف/ایندکس
   */
  async removeTermOfUseByIndex(index: number): Promise<void> {
    await this.waitForPackageInfoTermsOfUseTrashVisible(index);
    await this.clickPackageInfoTermsOfUseTrashByIndex(index);
  }
}
