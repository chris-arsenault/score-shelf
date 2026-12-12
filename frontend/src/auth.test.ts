// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const users = vi.hoisted(() => ({
  signinRedirectCallback: vi.fn(),
  signinRedirect: vi.fn(async () => undefined),
  signinSilent: vi.fn(),
  getUser: vi.fn(),
  removeUser: vi.fn(async () => undefined),
  settings: undefined as unknown,
}));

vi.mock("oidc-client-ts", () => ({
  UserManager: vi.fn(function (settings: unknown) {
    users.settings = settings;
    return users;
  }),
  WebStorageStateStore: vi.fn(),
}));

vi.mock("./config", () => ({
  config: {
    apiBaseUrl: "",
    authIssuer: "https://issuer.example/pool",
    authDomain: "auth.example",
    cognitoClientId: "app-client",
  },
}));

import { getAccessToken, loadUser, signIn, signOut } from "./auth";

describe("managed login", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("finishes the redirect once and returns to the page sign-in started on", async () => {
    window.history.replaceState(null, "", "/?code=abc&state=xyz");
    users.signinRedirectCallback.mockResolvedValue({
      state: "/#/pieces/sonata",
      access_token: "a",
    });

    const [first, second] = await Promise.all([loadUser(), loadUser()]);

    expect(first).toBe(second);
    expect(users.signinRedirectCallback).toHaveBeenCalledTimes(1);
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe(
      "/#/pieces/sonata"
    );
  });

  it("sends the current page as sign-in state and the site root as callback", async () => {
    window.history.replaceState(null, "", "/#/pieces/sonata");

    await signIn();

    expect(users.signinRedirect).toHaveBeenCalledWith({ state: "/#/pieces/sonata" });
    expect(users.settings).toMatchObject({
      authority: "https://issuer.example/pool",
      client_id: "app-client",
      redirect_uri: `${window.location.origin}/`,
      response_type: "code",
    });
  });

  it("sends the access token, renewing an expired one", async () => {
    users.getUser.mockResolvedValue({ expired: true, access_token: "old" });
    users.signinSilent.mockResolvedValue({ expired: false, access_token: "renewed" });

    expect(await getAccessToken()).toBe("renewed");
  });

  it("treats a failed renewal as signed out", async () => {
    users.getUser.mockResolvedValue({ expired: true, access_token: "old" });
    users.signinSilent.mockRejectedValue(new Error("invalid_grant"));

    expect(await getAccessToken()).toBeNull();
  });

  it("signs out of the pool's session and returns to the site root", async () => {
    const assign = vi.spyOn(window.location, "assign").mockImplementation(() => undefined);

    await signOut();

    expect(users.removeUser).toHaveBeenCalled();
    const logout = new URL(assign.mock.calls[0][0] as string);
    expect(logout.origin).toBe("https://auth.example");
    expect(logout.pathname).toBe("/logout");
    expect(logout.searchParams.get("client_id")).toBe("app-client");
    expect(logout.searchParams.get("logout_uri")).toBe(`${window.location.origin}/`);
  });
});
