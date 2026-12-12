import { signIn } from "../auth";
import { ErrorBanner, ViewHeader } from "../components/SharedUI";
import { useAsyncAction } from "../hooks";

export function SignInView() {
  const { busy, error, run, clearError } = useAsyncAction();

  return (
    <main className="page narrow">
      <ViewHeader title="Score Shelf" description="Sign in to your scores." />
      <ErrorBanner error={error} onDismiss={clearError} />
      <button
        type="button"
        className="btn"
        disabled={busy !== null}
        onClick={() => void run("Signing in", signIn)}
      >
        {busy ?? "Sign in"}
      </button>
    </main>
  );
}
