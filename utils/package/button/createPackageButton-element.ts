import type { Page } from "@playwright/test";
import type { CreatePackageButtonElements } from "./createPackageButton-type";

export const ceatePackageButtonElements = (
  page: Page,
): CreatePackageButtonElements => ({
  cratePackageButton: page.getByText("ساخت آگهی تخفیف"),
});
