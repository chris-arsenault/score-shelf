import { UserManager, WebStorageStateStore, type User } from "oidc-client-ts";
import { config } from "./config";

// Sign-in runs on the shared Ahara pool's managed login pages, so one sign-in
// (and its MFA) covers every Ahara app. The API accepts this client's access
// token only (backend/api/src/auth.rs).

let manager: UserManager | undefined;
let callback: Promise<User> | undefined;

const siteRoot = () => `${window.location.origin}/`;

const userManager = () => {
  if (!config.authIssuer || !config.authDomain || !config.cognitoClientId) {
    throw new Error("Missing sign-in configuration");
  }
  manager ??= new UserManager({
    authority: config.authIssuer,
    client_id: config.cognitoClientId,
    redirect_uri: siteRoot(),
    response_type: "code",
    scope: "openid email profile",
    userStore: new WebStorageStateStore({ store: window.localStorage }),
    automaticSilentRenew: true,
  });
  return manager;
};

const isSignInCallback = () => {
  const params = new URLSearchParams(window.location.search);
  return params.has("code") && params.has("state");
};

// The sign-in state carries the page (including its hash route) to return to.
const finishSignIn = async (users: UserManager) => {
  // One exchange per redirect, even when React mounts the app twice.
  callback ??= users.signinRedirectCallback();
  const user = await callback;
  const returnTo = typeof user.state === "string" && user.state.startsWith("/") ? user.state : "/";
  window.history.replaceState(null, "", returnTo);
  return user;
};

/**
 * Finishes a redirect back from the sign-in page, then returns the stored
 * user, renewing it through its refresh token when it has expired.
 */
export const loadUser = async (): Promise<User | null> => {
  const users = userManager();
  if (isSignInCallback()) return finishSignIn(users);
  const user = await users.getUser();
  if (!user || !user.expired) return user;
  return users.signinSilent().catch(() => null);
};

export const signIn = () =>
  userManager().signinRedirect({
    state: `${window.location.pathname}${window.location.search}${window.location.hash}`,
  });

export const signOut = async () => {
  await userManager().removeUser();
  const logout = new URL(`https://${config.authDomain}/logout`);
  logout.searchParams.set("client_id", config.cognitoClientId);
  logout.searchParams.set("logout_uri", siteRoot());
  window.location.assign(logout.toString());
};

export const onUserChanged = (listener: (user: User | null) => void) => {
  const users = userManager();
  const loaded = (user: User) => listener(user);
  const removed = () => listener(null);
  users.events.addUserLoaded(loaded);
  users.events.addUserUnloaded(removed);
  users.events.addSilentRenewError(removed);
  return () => {
    users.events.removeUserLoaded(loaded);
    users.events.removeUserUnloaded(removed);
    users.events.removeSilentRenewError(removed);
  };
};

/** The Cognito access token for API calls, or null when signed out. */
export const getAccessToken = async (): Promise<string | null> => {
  const user = await loadUser();
  return user?.access_token ?? null;
};
