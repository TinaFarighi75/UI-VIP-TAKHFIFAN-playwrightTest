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

  //---------------------------ACTIONS----------------------------------------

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
    await editor.click();
    await editor.fill("");
  }

  //---------------------------WAITS------------------------------------------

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

  //---------------------------ASSERTIONS-------------------------------------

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

  //---------------------------FLOWS (SCENARIOS)------------------------------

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
}
