import { expect, type Page } from "@playwright/test";

import { CreatePackageBusinessInfo } from "./businessInfo/businessInfo";
import { CreatePackageButton } from "./button/createPackageButton";
import { CreatePackagePackageInfo } from "./packageInfo/packageInfo";

export class CreatePackage {
  public readonly businessInfo: CreatePackageBusinessInfo;
  public readonly button: CreatePackageButton;
  public readonly packageInfo: CreatePackagePackageInfo;

  constructor(private readonly page: Page) {
    this.businessInfo = new CreatePackageBusinessInfo(page);
    this.button = new CreatePackageButton(page);
    this.packageInfo = new CreatePackagePackageInfo(page);
  }

  async getCreatedPackageId(name: string): Promise<string> {
    const link = this.page
      .getByRole("link", { name, exact: true })
      .and(this.page.locator('a[href*="/package/edit/"]'));
    await expect(link).toHaveAttribute("href", /\/package\/edit\/[1-9]\d*(?:[?#].*)?$/, {
      timeout: 45_000,
    });
    const href = await link.getAttribute("href");
    const packageId = href?.match(/\/package\/edit\/([1-9]\d*)(?:[?#].*)?$/)?.[1];
    if (!packageId) throw new Error(`شناسهٔ آگهی «${name}» در لینک ویرایش پیدا نشد`);
    return packageId;
  }
}
