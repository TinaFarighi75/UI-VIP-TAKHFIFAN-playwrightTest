//fixtures

import { request as playwrightRequest, test as base } from "@playwright/test";
import { retryTemporaryGatewayError } from "./Base/gatewayRetry";
import { LoginService } from "./login/loginAdminPannel";
import { Auth } from "./auth/auth";
import { users } from "../test-data/user-data";
import { SyncFlow } from "./syncFlow/syncFlow";
import { VendorCreate } from "./vendor/vendorCreate";
import { SyncPackageFlow } from "./syncPackage/syncPackageFlow";
import { CreatePackage } from "./package/createPackage";
type MyFixtures = {
  loginAdminApi: LoginService;
  authApi: Auth;
  syncFlowApi: SyncFlow;
  vendorCreateApi: VendorCreate;
  syncPackageFlowApi: SyncPackageFlow;
  createPackageApi: CreatePackage;
};

export const test = base.extend<MyFixtures, { authTokenAdmin: string }>({
  loginAdminApi: async ({ request }, use) => {
    await use(new LoginService(request));
  },
  authApi: async ({ request }, use) => {
    await use(new Auth(request));
  },
  authTokenAdmin: [async ({}, use) => {
    const request = await playwrightRequest.newContext({ timeout: 15_000 });
    try {
      const auth = new Auth(request);
      const defaultUser = users[0];
      await retryTemporaryGatewayError(() =>
        auth.loginRequest(defaultUser.username, defaultUser.password),
      );
      const { token } = await auth.getValidLoginResponselogin();
      await use(token);
    } finally {
      await request.dispose();
    }
  }, { scope: "worker", timeout: 90_000 }],

  syncFlowApi: async ({ request }, use) => {
    await use(new SyncFlow(request));
  },
  syncPackageFlowApi: async ({ request }, use) => {
    await use(new SyncPackageFlow(request));
  },
  // به جای request از page استفاده شد چون VendorCreate یک کلاس UI (POM) است
  vendorCreateApi: async ({ page }, use) => {
    await use(new VendorCreate(page));
  },
  createPackageApi: async ({ page }, use) => {
    await use(new CreatePackage(page));
  },
});

export { expect } from "@playwright/test";
