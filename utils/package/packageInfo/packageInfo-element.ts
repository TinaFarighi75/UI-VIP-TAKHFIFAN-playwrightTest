import type { Page } from "@playwright/test";
import type { CreatePackagePackageInfoElements } from "./packageInfo-type";

export const createPackagePackageInfoElements = (
  page: Page,
): CreatePackagePackageInfoElements => ({
  //-----------------------------SELECT CATEGORY---------------------------
  createPackagePackageInfoHeading: page.getByRole("heading", {
    name: "اطلاعات آگهی تخفیف",
  }),

  // بهترین سلکتور برای <select id="category" name="category">
  createPackagePackageInfoCategory: page
    .locator("#category")
    .or(page.getByRole("combobox", { name: "category" })),

  // آپشن بر اساس متن نمایش داده شده
  createPackagePackageInfoCategoryOptionByText: (categoryName: string) =>
    page
      .locator("#category option")
      .filter({ hasText: categoryName })
      .first()
      .or(page.getByRole("option", { name: categoryName, exact: true })),

  // آپشن بر اساس value (مثلاً "831")
  createPackagePackageInfoCategoryOptionByValue: (categoryValue: string) =>
    page.locator(`#category option[value="${categoryValue}"]`),

  //-----------------------------NAME AND DESCRIPTION---------------------------
  createPackagePackageInfoName: page.getByRole("textbox", {
    name: "name",
  }),
  createPackagePackageInfoDescription: page.getByRole("textbox", {
    name: "Rich Text Editor, main",
  }),
});
