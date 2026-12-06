// import { test, expect } from "../utils/fixtures";
// import type { vendorEdit } from "../utils/vendor/vendorEdite";
// import { urls } from "../test-data/url-data";
// import { vendorEditData, location, socialMedia, financial } from "../test-data/editVendor-data";


// async function editUserInformation(vendorEditApi: vendorEdit): Promise<void> {
//   const userInfo = vendorEditApi.VendorEditUserInfo;
//   await userInfo.fillUserName(vendorEditData.updateName);
//   await userInfo.fillPhoneNumber(vendorEditData.updatePhone);
//   await userInfo.selectBusinessType(vendorEditData.updatedBusinessType[0]);

//   await expect(userInfo.getUserNameInput()).toHaveValue(vendorEditData.updateName);
//   await expect(userInfo.getUserPhoneInput()).toHaveValue(vendorEditData.updatePhone);
//   await expect(userInfo.getBusinessTypeDropdown()).toHaveValue(vendorEditData.updatedBusinessType[0]);
// }

// async function editGeneralBusinessInformation(vendorEditApi: vendorEdit): Promise<void> {
//   const businessInfo = vendorEditApi.BusinessGeneralInformation;
//   await businessInfo.fillBusinessName(vendorEditData.businessName);
//   await businessInfo.selectBusinessCategory(vendorEditData.businessCategory[0]);
//   await businessInfo.selectPlatform(vendorEditData.platform[0]);
//   await businessInfo.fillMenuUrl(vendorEditData.menuUrl);
//   const currentCashierStatus = await businessInfo.getCashierMachineDropdown().inputValue();
//   expect(["true", "false"]).toContain(currentCashierStatus);
//   const nextCashierStatus = currentCashierStatus === "true" ? "false" : "true";
//   await businessInfo.selectCashierMachine(nextCashierStatus);

//   // if (nextCashierStatus === "true") {
//   //   if (!vendorEditData.cashRegister) {
//   //     throw new Error("cashRegister is required when isCashierMachine is true");
//   //   }
//   //   await expect(businessInfo.getCashRegisterDropdown()).toBeEnabled();
//   //   await businessInfo.selectCashRegister(vendorEditData.cashRegister);
//   //   await expect(businessInfo.getCashRegisterDropdown().locator("option:checked"))
//   //     .toHaveText(vendorEditData.cashRegister);
//   // } else {
//   //   await expect(businessInfo.getCashRegisterDropdown()).toBeDisabled();
//   // }

//   await businessInfo.fillBusinessRating(vendorEditData.rating);
//   await businessInfo.fillBusinessDescription(vendorEditData.description);

//   await expect(businessInfo.getBusinessNameInput()).toHaveValue(vendorEditData.businessName);
//   await expect(businessInfo.getBusinessCategoryDropdown()).toHaveValue(vendorEditData.businessCategory[0]);
//   await expect(businessInfo.getPlatformDropdown()).toHaveValue(vendorEditData.platform[0]);
//   await expect(businessInfo.getMenuUrlInput()).toHaveValue(vendorEditData.menuUrl);
//   await expect(businessInfo.getCashierMachineDropdown()).toHaveValue(nextCashierStatus);
//   await expect(businessInfo.getRatingInput()).toHaveValue(vendorEditData.rating[0]);
//   await expect(businessInfo.getBusinessDescriptionEditor()).toContainText(vendorEditData.description);
// }

// async function editBusinessImages(vendorEditApi: vendorEdit): Promise<void> {
//   const businessInfo = vendorEditApi.BusinessGeneralInformation;
//   // await businessInfo.replaceLogo("assets/logo.png");
//   // await businessInfo.replaceCover("assets/cover.png");

//   await businessInfo.uploadBusinessImage("assets/cover.png");
//   await businessInfo.uploadMenuImage("assets/cover.png");
//   await businessInfo.uploadContractImage("assets/cover.png");
// }

// async function editLocationInformation(vendorEditApi: vendorEdit): Promise<void> {
//   const locationInfo = vendorEditApi.BusinessLocationInformation;
//   await locationInfo.selectLocationOption("province", location.province);
//   await locationInfo.selectLocationOption("city", location.city);
//   await locationInfo.selectLocationOption("area", location.area);
//   await locationInfo.selectLocationOption("district", location.district);
//   await locationInfo.fillLongitude(location.longitude);
//   await locationInfo.fillLatitude(location.latitude);
//   await locationInfo.fillBusinessAddress(location.address);
//   await locationInfo.fillPhoneNumber(location.phone);

//   await expect(locationInfo.getLongitudeInput()).toHaveValue(location.longitude);
//   await expect(locationInfo.getLatitudeInput()).toHaveValue(location.latitude);
//   await expect(locationInfo.getBusinessAddressInput()).toHaveValue(location.address);
//   await expect(locationInfo.getPhoneInput()).toHaveValue(location.phone);
// }

// async function editSocialMediaInformation(vendorEditApi: vendorEdit): Promise<void> {
//   const socialInfo = vendorEditApi.SocialMediaInformation;
//   await socialInfo.fillInstagram(socialMedia.instagram);
//   await socialInfo.fillWebsite(socialMedia.website);
//   await socialInfo.fillTelegram(socialMedia.telegram);
//   await socialInfo.fillWhatsapp(socialMedia.whatsapp);
//   await socialInfo.fillFirstVideo(socialMedia.videos.first);
//   await socialInfo.fillSecondVideo(socialMedia.videos.second);
//   await socialInfo.fillThirdVideo(socialMedia.videos.third);

//   await expect(socialInfo.getInstagramInput()).toHaveValue(socialMedia.instagram);
//   await expect(socialInfo.getWebsiteInput()).toHaveValue(socialMedia.website);
//   await expect(socialInfo.getTelegramInput()).toHaveValue(socialMedia.telegram);
//   await expect(socialInfo.getWhatsappInput()).toHaveValue(socialMedia.whatsapp);
//   await expect(socialInfo.getFirstVideoInput()).toHaveValue(socialMedia.videos.first);
//   await expect(socialInfo.getSecondVideoInput()).toHaveValue(socialMedia.videos.second);
//   await expect(socialInfo.getThirdVideoInput()).toHaveValue(socialMedia.videos.third);
// }

// async function editFinancialInformation(vendorEditApi: vendorEdit): Promise<void> {
//   const financialInfo = vendorEditApi.general;
//   await financialInfo.selectBusinessType(financial.businessType);
//   await financialInfo.fillNationalId(financial.nationalId);
//   await financialInfo.fillGivenName(financial.givenName);
//   await financialInfo.fillSurname(financial.surname);
//   await financialInfo.fillBankAccount(financial.bankAccount);
//   await financialInfo.fillSheba(financial.sheba);
//   await financialInfo.uploadDocument(financial.documentImage);

//   const businessTypeRadio = {
//     real: financialInfo.getRealBusinessRadio(),
//     legal: financialInfo.getLegalBusinessRadio(),
//     foreign: financialInfo.getForeignBusinessRadio(),
//   };
//   await expect(businessTypeRadio[financial.businessType]).toBeChecked();
//   // await expect(financialInfo.getNationalIdInput()).toHaveValue(financial.nationalId);
//   await expect(financialInfo.getGivenNameInput()).toHaveValue(financial.givenName);
//   await expect(financialInfo.getSurnameInput()).toHaveValue(financial.surname);
//   await expect(financialInfo.getBankAccountInput()).toHaveValue(financial.bankAccount);
//   await expect(financialInfo.getShebaInput()).toHaveValue(financial.sheba);
// }

// test.describe("Vendor Edit Information", () => {
//   // استفاده از سشن ذخیره‌شده ادمین
//   test.use({ storageState: "playwright/.auth/user.json" });
//   // ⏱️ افزایش تایم‌اوت کل تست برای جلوگیری از تایم‌اوت استیجینگ در beforeEach
//   test.setTimeout(90000);

//   test.beforeEach(async ({ page, vendorCreateApi }) => {
//     await page.goto(urls.urlPanel, {
//       waitUntil: "domcontentloaded",
//       timeout: 60000,
//     });
//     await expect(page).toHaveURL(urls.urlPanel, { timeout: 30000 });
//     await vendorCreateApi.general.getVendorsButton().waitFor({
//       state: "visible",
//       timeout: 30000,
//     });

//     await page.goto(urls.urlEditBusiness(vendorEditData.vendorId), {
//       waitUntil: "domcontentloaded",
//       timeout: 60000,
//     });
//     // ۳. اطمینان از لود شدن فرم ویرایش
//     await expect(page).toHaveURL(new RegExp(`/business/edit/${vendorEditData.vendorId}`), { timeout: 30000 });

//   });

//   // Form editing assertions only: submit and persistence are not covered yet.
//   test("Edit vendor information across all form sections", async ({ vendorEditApi }) => {
//     await test.step("ویرایش اطلاعات کاربر", () => editUserInformation(vendorEditApi));
//     await test.step("ویرایش اطلاعات عمومی کسب‌وکار", () => editGeneralBusinessInformation(vendorEditApi));
//     await test.step("جایگزینی لوگو و کاور کسب‌وکار", () => editBusinessImages(vendorEditApi));
//     await test.step("ویرایش موقعیت و آدرس کسب‌وکار", () => editLocationInformation(vendorEditApi));
//     await test.step("ویرایش شبکه‌های اجتماعی و ویدیوها", () => editSocialMediaInformation(vendorEditApi));
//     await test.step("ویرایش اطلاعات مالی", () => editFinancialInformation(vendorEditApi));
//   });

//   test("TC01: ویرایش اطلاعات کاربر", async ({ vendorEditApi }) => {
//     await editUserInformation(vendorEditApi);
//   });

//   test("TC02: ویرایش اطلاعات عمومی کسب‌وکار", async ({ vendorEditApi }) => {
//     await editGeneralBusinessInformation(vendorEditApi);
//   });

//   test("TC03: آپلود تصاویر کسب‌وکار، منو و قرارداد", async ({ vendorEditApi }) => {
//     await editBusinessImages(vendorEditApi);
//   });

//   test("TC04: ویرایش موقعیت و آدرس کسب‌وکار", async ({ vendorEditApi }) => {
//     await editLocationInformation(vendorEditApi);
//   });

//   test("TC05: ویرایش شبکه‌های اجتماعی و ویدیوها", async ({ vendorEditApi }) => {
//     await editSocialMediaInformation(vendorEditApi);
//   });

//   test("TC06: ویرایش اطلاعات مالی", async ({ vendorEditApi }) => {
//     await editFinancialInformation(vendorEditApi);
//   });

// });


// old codes by me 

import { test, expect } from "../utils/fixtures";
import { urls } from "../test-data/url-data";
import { vendorEditData, location, socialMedia, financial } from "../test-data/editVendor-data";


test.describe("Vendor Edit Information", () => {
  // استفاده از سشن ذخیره‌شده ادمین
  test.use({ storageState: "playwright/.auth/user.json" });
  // ⏱️ افزایش تایم‌اوت کل تست برای جلوگیری از تایم‌اوت استیجینگ در beforeEach
  test.setTimeout(90000);

  test.beforeEach(async ({ page, vendorCreateApi }) => {
    await page.goto(urls.urlPanel, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await expect(page).toHaveURL(urls.urlPanel, { timeout: 30000 });
    await vendorCreateApi.general.getVendorsButton().waitFor({
      state: "visible",
      timeout: 30000,
    });

    await page.goto(urls.urlEditBusiness(vendorEditData.vendorId), {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    // ۳. اطمینان از لود شدن فرم ویرایش
    await expect(page).toHaveURL(new RegExp(`/business/edit/${vendorEditData.vendorId}`), { timeout: 30000 });

  });

  // This scenario verifies editing the form. Saving and persistence must be
  // added once the section submit controls and valid financial data are confirmed.
  test("Edit vendor information across all form sections", async ({ vendorEditApi }) => {
    const userInfo = vendorEditApi.VendorEditUserInfo;
    const businessInfo = vendorEditApi.BusinessGeneralInformation;
    const locationInfo = vendorEditApi.BusinessLocationInformation;
    const socialInfo = vendorEditApi.SocialMediaInformation;
    const financialInfo = vendorEditApi.general;

    await test.step("ویرایش اطلاعات کاربر", async () => {
      await userInfo.fillUserName(vendorEditData.updateName);
      await userInfo.fillPhoneNumber(vendorEditData.updatePhone);
      await userInfo.selectBusinessType(vendorEditData.updatedBusinessType[1]);

      await expect(userInfo.getUserNameInput()).toHaveValue(vendorEditData.updateName);
      await expect(userInfo.getUserPhoneInput()).toHaveValue(vendorEditData.updatePhone);
      await expect(userInfo.getBusinessTypeDropdown()).toHaveValue(vendorEditData.updatedBusinessType[0]);
    });

    await test.step("ویرایش اطلاعات عمومی کسب‌وکار", async () => {
      await businessInfo.fillBusinessName(vendorEditData.businessName);
      await businessInfo.selectBusinessCategory(vendorEditData.businessCategory[1]);
      await businessInfo.selectPlatform(vendorEditData.platform[0]);
      await businessInfo.fillMenuUrl(vendorEditData.menuUrl);
      const currentCashierStatus = await businessInfo.getCashierMachineDropdown().inputValue();
      expect(["true", "false"]).toContain(currentCashierStatus);
      const nextCashierStatus = currentCashierStatus === "true" ? "false" : "true";
      await businessInfo.selectCashierMachine(nextCashierStatus);

      if (nextCashierStatus === "true") {
        if (!vendorEditData.cashRegister) {
          throw new Error("cashRegister is required when isCashierMachine is true");
        }
        await expect(businessInfo.getCashRegisterDropdown()).toBeEnabled();
        await businessInfo.selectCashRegister(vendorEditData.cashRegister);
        await expect(businessInfo.getCashRegisterDropdown().locator("option:checked"))
          .toHaveText(vendorEditData.cashRegister);
      } else {
        await expect(businessInfo.getCashRegisterDropdown()).toBeDisabled();
      }

      await businessInfo.fillBusinessRating(vendorEditData.rating);
      await businessInfo.fillBusinessDescription(vendorEditData.description);

      await expect(businessInfo.getBusinessNameInput()).toHaveValue(vendorEditData.businessName);
      // await expect(businessInfo.getBusinessCategoryDropdown()).toHaveValue(vendorEditData.businessCategory[0]);
      await expect(businessInfo.getPlatformDropdown()).toHaveValue(vendorEditData.platform[0]);
      await expect(businessInfo.getMenuUrlInput()).toHaveValue(vendorEditData.menuUrl);
      await expect(businessInfo.getCashierMachineDropdown()).toHaveValue(nextCashierStatus);
      await expect(businessInfo.getRatingInput()).toHaveValue(vendorEditData.rating[0]);
      await expect(businessInfo.getBusinessDescriptionEditor()).toContainText(vendorEditData.description);
    });

    await test.step("جایگزینی لوگو و کاور کسب‌وکار", async () => {
      // await businessInfo.replaceLogo("assets/logo.png");
      // await businessInfo.replaceCover("assets/cover.png");

      await businessInfo.uploadBusinessImage("assets/cover.png");
      await businessInfo.uploadMenuImage("assets/cover.png");
      await businessInfo.uploadContractImage("assets/cover.png");
    });

    await test.step("ویرایش موقعیت و آدرس کسب‌وکار", async () => {
      await locationInfo.selectLocationOption("province", location.province);
      await locationInfo.selectLocationOption("city", location.city);
      await locationInfo.selectLocationOption("area", location.area);
      await locationInfo.selectLocationOption("district", location.district);
      await locationInfo.fillLongitude(location.longitude);
      await locationInfo.fillLatitude(location.latitude);
      await locationInfo.fillBusinessAddress(location.address);
      await locationInfo.fillPhoneNumber(location.phone);

      await expect(locationInfo.getLongitudeInput()).toHaveValue(location.longitude);
      await expect(locationInfo.getLatitudeInput()).toHaveValue(location.latitude);
      await expect(locationInfo.getBusinessAddressInput()).toHaveValue(location.address);
      await expect(locationInfo.getPhoneInput()).toHaveValue(location.phone);
    });

    await test.step("ویرایش شبکه‌های اجتماعی و ویدیوها", async () => {
      await socialInfo.fillInstagram(socialMedia.instagram);
      await socialInfo.fillWebsite(socialMedia.website);
      await socialInfo.fillTelegram(socialMedia.telegram);
      await socialInfo.fillWhatsapp(socialMedia.whatsapp);
      await socialInfo.fillFirstVideo(socialMedia.videos.first);
      await socialInfo.fillSecondVideo(socialMedia.videos.second);
      await socialInfo.fillThirdVideo(socialMedia.videos.third);

      await expect(socialInfo.getInstagramInput()).toHaveValue(socialMedia.instagram);
      await expect(socialInfo.getWebsiteInput()).toHaveValue(socialMedia.website);
      await expect(socialInfo.getTelegramInput()).toHaveValue(socialMedia.telegram);
      await expect(socialInfo.getWhatsappInput()).toHaveValue(socialMedia.whatsapp);
      await expect(socialInfo.getFirstVideoInput()).toHaveValue(socialMedia.videos.first);
      await expect(socialInfo.getSecondVideoInput()).toHaveValue(socialMedia.videos.second);
      await expect(socialInfo.getThirdVideoInput()).toHaveValue(socialMedia.videos.third);
    });

    await test.step("ویرایش اطلاعات مالی", async () => {
      await financialInfo.selectBusinessType(financial.businessType);
      await financialInfo.fillNationalId(financial.nationalId);
      await financialInfo.fillGivenName(financial.givenName);
      await financialInfo.fillSurname(financial.surname);
      await financialInfo.fillBankAccount(financial.bankAccount);
      await financialInfo.fillSheba(financial.sheba);
      await financialInfo.uploadDocument(financial.documentImage);

      const businessTypeRadio = {
        real: financialInfo.getRealBusinessRadio(),
        legal: financialInfo.getLegalBusinessRadio(),
        foreign: financialInfo.getForeignBusinessRadio(),
      };
      await expect(businessTypeRadio[financial.businessType]).toBeChecked();
      await expect(financialInfo.getNationalIdInput()).toHaveValue(financial.nationalId);
      await expect(financialInfo.getGivenNameInput()).toHaveValue(financial.givenName);
      await expect(financialInfo.getSurnameInput()).toHaveValue(financial.surname);
      await expect(financialInfo.getBankAccountInput()).toHaveValue(financial.bankAccount);
      await expect(financialInfo.getShebaInput()).toHaveValue(financial.sheba);
    });
  });
});
