import type { Page } from "@playwright/test";
import type { CreatePackagePackageInfoElements } from "./packageInfo-type";

export const createPackagePackageInfoElements = (
  page: Page,
): CreatePackagePackageInfoElements => ({
  createPackagePackageInfoHeading: page.getByRole("heading", {
    name: "اطلاعات آگهی تخفیف",
  }),
});
