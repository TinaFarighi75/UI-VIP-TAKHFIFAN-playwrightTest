import { expect, type Locator, type Page } from "@playwright/test";
import { createPackageBusinessInfoElements } from "./businessInfo-element";
import type { CreatePackageBusinessInfoElements } from "./businessInfo-type";

export class CreatePackageBusinessInfo {
  private readonly page: Page;
  private readonly createPackageBusinessInfo: CreatePackageBusinessInfoElements;

  constructor(page: Page) {
    this.page = page;
    this.createPackageBusinessInfo = createPackageBusinessInfoElements(page);
  }

  //---------------------------ELEMENTS---------------------------------------

  getCreatePackageHeadingPage(): Locator {
    return this.createPackageBusinessInfo.createPackageHeadingPage;
  }

  getCreatePackageBusinessInfoHeading(): Locator {
    return this.createPackageBusinessInfo.createPackageBusinessInfoHeading;
  }

  getCreatePackageBusinessInfoName(): Locator {
    return this.createPackageBusinessInfo.createPackegaeBusinessInfoName;
  }

  getCreatePackageBusinessInfoCategory(): Locator {
    return this.createPackageBusinessInfo.createPackegaeBusinessInfoCategory;
  }

  //---------------------------ACTIONS----------------------------------------

  //---------------------------WAITS------------------------------------------

  async waitForBusinessInfoNameVisible(): Promise<void> {
    await this.getCreatePackageBusinessInfoName().waitFor({
      state: "visible",
    });
  }

  async waitForBusinessInfoCategoryVisible(): Promise<void> {
    await this.getCreatePackageBusinessInfoCategory().waitFor({
      state: "visible",
    });
  }

  //---------------------------ASSERTIONS-------------------------------------

  async expectBusinessInfoNameNotEmpty(): Promise<void> {
    await expect(this.getCreatePackageBusinessInfoName()).toHaveValue(/\S/, {
      timeout: 30_000,
    });
  }

  async expectBusinessInfoNameValue(businessName: string): Promise<void> {
    await expect(this.getCreatePackageBusinessInfoName()).toHaveValue(
      businessName,
    );
  }

  async expectBusinessInfoCategoryNotEmpty(): Promise<void> {
    await expect(this.getCreatePackageBusinessInfoCategory()).not.toHaveValue(
      "",
      { timeout: 30_000 },
    );
  }

  async expectBusinessInfoCategoryValue(category: string): Promise<void> {
    await expect(this.getCreatePackageBusinessInfoCategory()).toHaveValue(
      category,
    );
  }

  async expectBusinessInfoNameDisabled(): Promise<void> {
    await expect(this.getCreatePackageBusinessInfoName()).toBeDisabled();
  }

  async expectBusinessInfoCategoryDisabled(): Promise<void> {
    await expect(this.getCreatePackageBusinessInfoCategory()).toBeDisabled();
  }

  //---------------------------FLOWS (SCENARIOS)------------------------------

  /**
   * مقدار نام و دسته‌بندی نباید خالی باشد و نباید قابل تغییر باشد.
   */
  async expectBusinessInfoValuesNotEmpty(): Promise<void> {
    await this.expectBusinessInfoNameNotEmpty();
    await this.expectBusinessInfoCategoryNotEmpty();
    await this.expectBusinessInfoNameDisabled();
    await this.expectBusinessInfoCategoryDisabled();
  }

  /**
   * مقدار نام و دسته‌بندی باید با مقدار داده‌شده برابر باشد و نباید قابل تغییر باشد.
   */
  async expectBusinessInfoValues(params: {
    businessName: string;
    category: string;
  }): Promise<void> {
    await this.expectBusinessInfoNameValue(params.businessName);
    await this.expectBusinessInfoCategoryValue(params.category);
    await this.expectBusinessInfoNameDisabled();
    await this.expectBusinessInfoCategoryDisabled();
  }
}
