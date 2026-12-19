import type { Page } from "@playwright/test";
import type { CreatePackageBusinessInfoElements } from "./businessInfo-type";

export const createPackageBusinessInfoElements = (
  page: Page,
): CreatePackageBusinessInfoElements => ({
  createPackageHeadingPage: page.getByRole("heading", {
    name: "ایجاد آگهی تخفیف جدید",
  }),
  createPackageBusinessInfoHeading: page.getByRole("heading", {
    name: "اطلاعات کسب و کار",
  }),
  createPackegaeBusinessInfoName: page.getByRole("textbox", {
    name: "* نام کسب و کار",
    exact: true,
  }),
  createPackegaeBusinessInfoCategory: page.getByRole("textbox", {
    name: "* دسته بندی",
    exact: true,
  }),
});
