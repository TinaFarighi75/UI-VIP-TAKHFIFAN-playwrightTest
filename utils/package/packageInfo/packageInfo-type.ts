import type { Locator } from "@playwright/test";

export type CreatePackagePackageInfoElements = {
  createPackagePackageInfoHeading: Locator;
  // سلکتور اصلی تگ select دسته‌بندی
  createPackagePackageInfoCategory: Locator;
  // سلکتور آپشن بر اساس متن دسته‌بندی
  createPackagePackageInfoCategoryOptionByText: (
    categoryName: string,
  ) => Locator;
  // سلکتور آپشن بر اساس value
  createPackagePackageInfoCategoryOptionByValue: (
    categoryValue: string,
  ) => Locator;

  //-----------------------------NAME AND DESCRIPTION---------------------------

  createPackagePackageInfoName: Locator;
  createPackagePackageInfoDescription: Locator;
};
