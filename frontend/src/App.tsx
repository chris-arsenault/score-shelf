import { useEffect, useState } from "react";

import { loadUser, onUserChanged, signOut } from "./auth";
import { useHashRoute } from "./hooks";
import { PieceView } from "./views/PieceView";
import { PiecesView } from "./views/PiecesView";
import { SignInView } from "./views/SignInView";

type SessionState = "checking" | "signedIn" | "signedOut";

export function App() {
  const [session, setSession] = useState<SessionState>("checking");

  useEffect(() => {
    const apply = (user: unknown) => setSession(user ? "signedIn" : "signedOut");
    loadUser()
      .then(apply)
      .catch((error: unknown) => {
        console.error(error);
        setSession("signedOut");
      });
    return onUserChanged(apply);
  }, []);

  if (session === "checking") return null;
  if (session === "signedOut") return <SignInView />;

  const handleSignOut = () => {
    setSession("signedOut");
    signOut().catch((error: unknown) => console.error(error));
  };

  return <Shelf onSignOut={handleSignOut} />;
}

// Mounted after sign-in, so the route reads the hash the sign-in restored.
function Shelf({ onSignOut }: { onSignOut: () => void }) {
  const route = useHashRoute();

  return (
    <>
      <nav className="topbar">
        <a href="#/">Score Shelf</a>
        <button type="button" className="btn btn-quiet" onClick={onSignOut}>
          Sign out
        </button>
      </nav>
      {route.view === "piece" ? <PieceView slug={route.slug} /> : <PiecesView />}
    </>
  );
}
