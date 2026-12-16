import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { AuthProvider, useAuth } from "@/context/auth-context";

import { LogOutButton } from "@/components/logout-button";

let authCallback: ((event: string, session: unknown) => void) | null = null;
const mockSignOut = vi.fn();
const mockUnsubscribe = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signOut: mockSignOut,
      onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
        authCallback = cb;
        return {
          data: { subscription: { unsubscribe: mockUnsubscribe } },
        };
      },
    },
  }),
}));

function AuthProbe() {
  const { user, isLoading, isGuest } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="guest">{String(isGuest)}</span>
      <span data-testid="user">{user?.email ?? "none"}</span>
    </div>
  );
}

describe("Auth flow (login & logout)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authCallback = null;
    global.fetch = vi.fn();
  });

  it("syncs user profile on SIGNED_IN and resets on SIGNED_OUT", async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: "11111111-1111-1111-1111-111111111111",
        email: "dev@example.com",
        name: "dev",
      }),
    } as Response);

    render(
      <AuthProvider>
        <AuthProbe />
        <LogOutButton />
      </AuthProvider>,
    );

    await act(async () => {
      authCallback?.("SIGNED_IN", {
        access_token: "test-token",
        user: {
          id: "11111111-1111-1111-1111-111111111111",
          email: "dev@example.com",
        },
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("dev@example.com");
      expect(screen.getByTestId("guest")).toHaveTextContent("false");
    });

    mockSignOut.mockResolvedValueOnce({ error: null });
    await userEvent.click(screen.getByRole("button", { name: /log out/i }));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId("user")).toHaveTextContent("none");
      expect(screen.getByTestId("guest")).toHaveTextContent("true");
    });
  });
});
