import type { Locator } from "@playwright/test";

export type CreatePackagePackageInfoElements = {
  //-----------------------------SELECT CATEGORY---------------------------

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

  //-----------------------------PICTURES--------------------------

  createPackagePackageInfoPicDescription: Locator;
  createPackagePackageInfoPicSelect: Locator;

  createPackagePackageInfoPicSelectByIndex: (index: number) => Locator;

  //-----------------------------TERMS OF USE--------------------------
  createPackagePackageInfoTermsOfUseHeading: Locator;
  createPackagePackageInfoTermsOfUsepageButton: Locator;
  createPackagePackageInfoTermsOfUseInputBox: Locator;
  createPackagePackageInfoTermsOfUseTrashByIndex: (index: number) => Locator;

  //-----------------------------PRICE--------------------------
  createPackagePackageInfoPriceHeading: Locator;
  createPackageInfoOriginalPackage: Locator;
  createPackagePackageInfoBusinessIncomeFromEachSale: Locator;
  createPackagePackageInfoDiscountAmount: Locator;
  createPackagePackageInfoPriceTypeRadio: Locator;
  createPackagePackageInfoPriceTypeName: (typeName: string) => Locator;
  createPackagePackageInfoPriceCommission: Locator;
  createPackagePackageInfoPriceCommissionPriceByDiscount: Locator;
  createPackagePackageInfoPriceCommissionPriceTakhfifanIncome: Locator;
  createPackagePackageInfoPriceCommissionTax: Locator;
  createPackagePackageInfoPriceOriginalPrice: Locator;
  createPackagePackageInfoPricePriceByDiscount: Locator;
  createPackagePackageInfoPricePercentage: Locator;
  createPackagePackageInfoPriceTakhfifanCommission: Locator;
  createPackagePackageInfoVendorIncomeFromEachSale: Locator;
  createPackagePackageInfoVendorIncomeFromEachSaleInput: Locator;

  //-----------------------------DISPLAY A DISCOUNT ADVERTISEMENT ON THE WEBSITE-------------------------
  createPackagePackageInfoDisplayPackageTitle: Locator;
  createPackagePackageInfoStartDate: Locator;
  createPackagePackageInfoStartDateInput: Locator;
  createPackagePackageInfoStartTimeInput: Locator;
  createPackagePackageInfoEndDate: Locator;
  createPackagePackageInfoEndDateInput: Locator;
  createPackagePackageInfoEndTimeInput: Locator;
  createPackagePackageInfoCleareInputBox: Locator;
  createPackagePackageInfoCouponValidityHeading: Locator;
  createPackagePackageInfoCouponValidity: Locator;
  createPackagePackageInfoCouponValidityOptionByValue: (
    days: string,
  ) => Locator;
  createPackagePackageInfoCouponUsableFrom: Locator;
  createPackagePackageInfoCouponUsableFromInput: Locator;
  createPackagePackageInfoCouponUsableFromTimeInput: Locator;
  createPackagePackageInfoCouponUsableTo: Locator;
  createPackagePackageInfoCouponUsableToInput: Locator;
  createPackagePackageInfoCouponUsableToTimeInput: Locator;
  createPackagePackageInfoCapacityHeading: Locator;
  createPackagePackageInfoSort: Locator;
  createPackagePackageInfoCapacity: Locator;
  createPackagePackageInfoUserCapacity: Locator;
  createPackagePackageInfoUserCapacityOptionByValue: (value: string) => Locator;
  createPackagePackageInfoUserCapacityInput: Locator;
  createPackagePackageInfoEmptyPackageTitleError: Locator;
  createPackagePackageInfoEmptyCategoryErrorToast: Locator;
  createPackagePackageInfoEmptyPriceErrorToast1: Locator;
  createPackagePackageInfoEmptyPriceErrorToast2: Locator;
  createPackagePackageInfoTheEndOfTheShowBeforeTheshowBeginsErrorToast: Locator;
  createPackagePackageInfoValidityEndDateIsBeforeValidityStartDateErrorToast: Locator;
  createPackagePackageInfoExpirationDateBeforeTheEndOfTheScreeningErrorToast: Locator;
  createPackagePackageInfoWithoutDescriptionAndTerrmsOfUseErrorToast: Locator;
  createPackagePackageInfoWithoutDescriptionErrorToast: Locator;
  createPackagePackageInfoWithoutTermsOfUseErrorToast: Locator;
};
