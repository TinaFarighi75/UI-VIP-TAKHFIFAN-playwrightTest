// utils/vendor/createPackageButton/createPackageButton.ts
import { expect, type Locator, type Page } from "@playwright/test";
import { urls } from "../../../test-data/url-data";
import { ceatePackageButtonElements } from "./createPackageButton-element";
import type { CreatePackageButtonElements } from "./createPackageButton-type";

export class CreatePackageButton {
  private readonly page: Page;
  private readonly createPackageButton: CreatePackageButtonElements;

  constructor(page: Page) {
    this.page = page;
    this.createPackageButton = ceatePackageButtonElements(page);
  }

  //---------------------------ELEMENTS---------------------------------------

  getCreatePackageButton(): Locator {
    return this.createPackageButton.cratePackageButton;
  }

  //---------------------------ACTIONS----------------------------------------

  async clickCreatePackageButton(): Promise<void> {
    await this.getCreatePackageButton().click();
  }

  //---------------------------WAITS------------------------------------------

  async waitForCreatePackageButtonVisible(): Promise<void> {
    await this.getCreatePackageButton().waitFor({
      state: "visible",
      timeout: 10000,
    });
  }

  async waitForCreatePackageButtonHidden(): Promise<void> {
    await this.getCreatePackageButton().waitFor({
      state: "hidden",
      timeout: 10000,
    });
  }

  //---------------------------ASSERTIONS-------------------------------------

  async expectCreatePackageButtonVisible(): Promise<void> {
    await expect(this.getCreatePackageButton()).toBeVisible();
  }

  async expectCreatePackageButtonHidden(): Promise<void> {
    await expect(this.getCreatePackageButton()).toBeHidden();
  }

  async expectCreatePackageButtonEnabled(): Promise<void> {
    await expect(this.getCreatePackageButton()).toBeEnabled();
  }

  async expectCreatePackageButtonDisabled(): Promise<void> {
    await expect(this.getCreatePackageButton()).toBeDisabled();
  }

  //---------------------------FLOWS (SCENARIOS)------------------------------

  /**
   * سناریو: منتظر ماندن برای نمایش دکمه و کلیک روی آن
   */
  async openCreatePackageFlow(): Promise<void> {
    await this.waitForCreatePackageButtonVisible();
    await this.clickCreatePackageButton();
  }
  /**
   * سناریو : رفتن به صفحه ادیت بیزینس
   */
  async goToEditBusinessPage(businessId: string | number): Promise<void> {
    await this.page.goto(urls.urlEditBusiness(businessId));
  }
}
