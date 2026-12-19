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
  createPackagePackageInfoCategory: page.getByRole("combobox", {
    name: "*دسته‌بندی",
    exact: true,
  }),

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
    name: "* عنوان",
    exact: true,
  }),
  createPackagePackageInfoDescription: page.getByRole("textbox", {
    name: "Rich Text Editor, main",
  }),

  //-----------------------------PICTURES--------------------------

  createPackagePackageInfoPicDescription: page.getByText(
    "تصاویر(حداکثر حجم قابل قبول ۲ مگابایت)",
  ),

  createPackagePackageInfoPicSelect: page.locator(
    'div:has(> .simple-icon-camera) > input[type="file"]',
  ).first(),

  // دسترسی دقیق با ایندکس (مثلاً index = 0, 1, 2)
  createPackagePackageInfoPicSelectByIndex: (index: number) =>
    page.locator('div:has(> .simple-icon-camera) > input[type="file"]').nth(index),

  //-----------------------------TERMS OF USE--------------------------

  createPackagePackageInfoTermsOfUseHeading: page.getByRole("heading", {
    name: "شرایط استفاده",
  }),

  createPackagePackageInfoTermsOfUsepageButton: page.getByRole("button", {
    name: "افزودن شرایط جدید",
  }),

  createPackagePackageInfoTermsOfUseInputBox: page.locator(
    'input[name="useCondition"]',
  ),

  createPackagePackageInfoTermsOfUseTrashByIndex: (index: number) =>
    page.locator(".simple-icon-trash").nth(index),

  //-----------------------------PRICE--------------------------

  //-----------------------------CALC PRICE BY DISCOUNT--------------------------

  createPackagePackageInfoPriceHeading: page.getByRole("heading", {
    name: "قیمت",
  }),
  createPackageInfoOriginalPackage: page.getByRole("textbox", {
    name: "قیمت اصلی (ریال)",
  }),
  createPackagePackageInfoBusinessIncomeFromEachSale: page.getByRole(
    "textbox",
    { name: "درآمد کسب و کار از هر فروش (ريال)" },
  ),
  createPackagePackageInfoDiscountAmount: page.getByRole("textbox", {
    name: "میزان کمیسیون تخفیفان",
  }),

  createPackagePackageInfoPriceTypeRadio: page.getByRole("radio"),
  createPackagePackageInfoPriceTypeName: (typeName: string) =>
    page.getByText(typeName, { exact: true }).locator("..").getByRole("radio"),

  createPackagePackageInfoPriceCommission: page.locator("commission-box"),
  createPackagePackageInfoPriceCommissionPriceByDiscount: page.getByText(
    "میزان قیمت با تخفیف",
  ),
  createPackagePackageInfoPriceCommissionPriceTakhfifanIncome: page.getByText(
    "میزان درآمد تخفیفان",
  ),
  createPackagePackageInfoPriceCommissionTax: page.getByText("میزان مالیات"),

  //-----------------------------CALC VENDOR INCOME--------------------------
  createPackagePackageInfoPriceOriginalPrice: page.getByRole("textbox", {
    name: "قیمت اصلی (ریال)",
  }),
  createPackagePackageInfoPricePriceByDiscount: page.getByRole("textbox", {
    name: "قیمت با تخفیف (ریال)",
  }),
  createPackagePackageInfoPricePercentage: page.getByRole("textbox", {
    name: "درصد قیمت با تخفیف",
  }),
  createPackagePackageInfoPriceTakhfifanCommission: page.getByRole("textbox", {
    name: "میزان کمیسیون تخفیفان",
  }),

  createPackagePackageInfoVendorIncomeFromEachSale: page.getByText(
    "میزان درآمد شریک تجاری",
  ),

  //-----------------------------CALC COMMISSION --------------------------
  createPackagePackageInfoVendorIncomeFromEachSaleInput: page.getByRole(
    "textbox",
    { name: "درآمد کسب و کار از هر فروش (ريال)" },
  ),

  //-----------------------------DISPLAY A DISCOUNT ADVERTISEMENT ON THE WEBSITE-------------------------
  createPackagePackageInfoDisplayPackageTitle: page.getByRole("heading", {
    name: "نمایش  آگهی تخفیف بر روی سایت",
  }),
  createPackagePackageInfoStartDate: page.getByRole("textbox", {
    name: "زمان شروع نمایش روی سایت ",
  }),

  createPackagePackageInfoStartDateInput: page
    .locator("label.pure-material-textfield-outlined")
    .filter({ hasText: /^\s*زمان شروع نمایش روی سایت\s*$/ })
    .locator('input[type="text"]'),

  createPackagePackageInfoStartTimeInput: page
    .locator("div.col-xs-12.col-sm-6")
    .filter({
      has: page
        .locator("label.pure-material-textfield-outlined")
        .filter({ hasText: /^\s*زمان شروع نمایش روی سایت\s*$/ }),
    })
    .locator('input[type="time"]'),

  createPackagePackageInfoEndDate: page.getByRole("textbox", {
    name: "زمان پایان نمایش روی سایت ",
  }),

  createPackagePackageInfoEndDateInput: page
    .locator("label.pure-material-textfield-outlined")
    .filter({ hasText: /^\s*زمان پایان نمایش روی سایت\s*$/ })
    .locator('input[type="text"]'),

  createPackagePackageInfoEndTimeInput: page
    .locator("div.col-xs-12.col-sm-6")
    .filter({
      has: page
        .locator("label.pure-material-textfield-outlined")
        .filter({ hasText: /^\s*زمان پایان نمایش روی سایت\s*$/ }),
    })
    .locator('input[type="time"]'),

  createPackagePackageInfoCleareInputBox: page.locator(".simple-icon-close"),

  createPackagePackageInfoCouponValidityHeading: page.getByRole("heading", {
    name: "اعتبار کوپن ها",
  }),
  createPackagePackageInfoCouponValidity: page.locator("#validTo"),
  createPackagePackageInfoCouponValidityOptionByValue: (days: string) =>
    page.locator(`#validTo option[value="${days}"]`),
  createPackagePackageInfoCouponUsableFrom: page.getByRole("textbox", {
    name: "قابل استفاده از",
  }),
  createPackagePackageInfoCouponUsableFromInput: page
    .locator("label.pure-material-textfield-outlined")
    .filter({ hasText: /^\s*قابل استفاده از\s*$/ })
    .locator('input[type="text"]'),
  createPackagePackageInfoCouponUsableFromTimeInput: page
    .locator("div.col-xs-12.col-sm-6")
    .filter({
      has: page
        .locator("label.pure-material-textfield-outlined")
        .filter({ hasText: /^\s*قابل استفاده از\s*$/ }),
    })
    .locator('input[type="time"]'),
  createPackagePackageInfoCouponUsableTo: page.getByRole("textbox", {
    name: "قابل استفاده تا",
  }),
  createPackagePackageInfoCouponUsableToInput: page
    .locator("label.pure-material-textfield-outlined")
    .filter({ hasText: /^\s*قابل استفاده تا\s*$/ })
    .locator('input[type="text"]'),
  createPackagePackageInfoCouponUsableToTimeInput: page
    .locator("div.col-xs-12.col-sm-6")
    .filter({
      has: page
        .locator("label.pure-material-textfield-outlined")
        .filter({ hasText: /^\s*قابل استفاده تا\s*$/ }),
    })
    .locator('input[type="time"]'),

  //-----------------------------CAPACITY AND ORDERING OF DISCOUNT ADS--------------------------

  createPackagePackageInfoCapacityHeading: page.getByRole("heading", {
    name: "ظرفیت و ترتیب آگهی تخفیف",
  }),
  createPackagePackageInfoSort: page.getByRole("textbox", {
    name: "ترتیب نمایش آگهی تخفیف روی سایت",
  }),
  createPackagePackageInfoCapacity: page.getByRole("textbox", {
    name: "ظرفیت (کل موجودی قابل فروش کوپن)",
  }),
  createPackagePackageInfoUserCapacity: page.locator(
    "#max_sellable_qty_per_user",
  ),
  createPackagePackageInfoUserCapacityOptionByValue: (value: string) =>
    page.locator(`#max_sellable_qty_per_user option[value="${value}"]`),
  createPackagePackageInfoUserCapacityInput: page.getByRole("textbox", {
    name: "سقف دلخواه",
  }),

  createPackagePackageInfoEmptyPackageTitleError: page.getByText(
    "عنوان آگهی تخفیف الزامی است",
  ),
  createPackagePackageInfoEmptyCategoryErrorToast: page.getByText(
    "خطایی در ساخت آگهی تخفیف رخ داده است",
  ),
  createPackagePackageInfoEmptyPriceErrorToast1: page.getByText(
    "قیمت نباید خالی باشد",
  ),
  createPackagePackageInfoEmptyPriceErrorToast2:
    page.getByText("قیمت عدد نیست"),

  createPackagePackageInfoTheEndOfTheShowBeforeTheshowBeginsErrorToast:
    page.getByText("تاریخ شروع نمایش آگهی نمی‌تواند بعد از تاریخ پایان باشد"),

  createPackagePackageInfoValidityEndDateIsBeforeValidityStartDateErrorToast:
    page.getByText("تاریخ شروع اعتبار کوپن نمی‌تواند بعد از تاریخ پایان باشد"),

  createPackagePackageInfoExpirationDateBeforeTheEndOfTheScreeningErrorToast:
    page.getByText(
      "تاریخ پایان اعتبار کوپن‌ها نمیتواند کوچکتر از تاریخ پایان نمایش بر روی سایت باشد",
    ),
  createPackagePackageInfoWithoutDescriptionAndTerrmsOfUseErrorToast:
    page.getByText(
      "قبل از سینک، این فیلدها باید تکمیل شوند: توضیحات، شرایط استفاده",
    ),
  createPackagePackageInfoWithoutDescriptionErrorToast: page.getByText(
    "قبل از سینک، این فیلدها باید تکمیل شوند: توضیحات",
  ),
  createPackagePackageInfoWithoutTermsOfUseErrorToast: page.getByText(
    "قبل از سینک، این فیلدها باید تکمیل شوند: شرایط استفاده",
  ),
  
});
