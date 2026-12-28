import { unstable_rethrow } from "next/navigation";

export const CONNECTION_ERROR = "Couldn't reach the server. Check your connection and try again.";

/**
 * Wraps a server action for `useActionState`. Unlike a returned error, a lost
 * connection makes the action throw, which would replace the whole page with
 * the error screen; this turns it into a state the component can show.
 * Redirects are thrown too, so those go back to Next.js.
 */
export const catchLostConnection =
  <State>(
    action: (state: State, formData: FormData) => Promise<State>,
    toErrorState: (state: Awaited<State>) => State,
  ) =>
  async (state: Awaited<State>, formData: FormData): Promise<State> => {
    try {
      return await action(state, formData);
    } catch (error) {
      unstable_rethrow(error);
      return toErrorState(state);
    }
  };
