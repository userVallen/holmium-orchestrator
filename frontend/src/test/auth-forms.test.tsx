import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignUpDialog } from "@/components/signup-dialog";
import { LogInDialog } from "@/components/login-dialog";

const mockSignUp = vi.fn();
const mockSignInWithPassword = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signUp: mockSignUp,
      signInWithPassword: mockSignInWithPassword,
    },
  }),
}));

describe("Sign up dialog", () => {
  const onOpenChange = vi.fn();
  const onSwitchToLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders nothing when open is false", () => {
    render(
      <SignUpDialog
        open={false}
        onOpenChange={onOpenChange}
        onSwitchToLogin={onSwitchToLogin}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("submits sign up form and closes the dialog", async () => {
    mockSignUp.mockResolvedValueOnce({
      data: {
        user: {
          id: "11111111-1111-1111-1111-111111111111",
          email: "user@example.com",
        },
        session: null,
      },
      error: null,
    });

    render(
      <SignUpDialog
        open={true}
        onOpenChange={onOpenChange}
        onSwitchToLogin={onSwitchToLogin}
      />,
    );

    await userEvent.type(screen.getByLabelText(/name/i), "User");
    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "user1234");
    await userEvent.click(screen.getByRole("button", { name: /Sign up/i }));

    // * Sign up submitted
    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "user1234",
        options: {
          data: { name: "User" },
        },
      });
    });

    // * Dialog closes
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("shows a warning for existing users and calls onSwitchToLogin when the log in button is clicked", async () => {
    mockSignUp.mockResolvedValueOnce({
      data: { user: { id: null, email: null }, session: null },
      error: Object.assign(new Error("User already exists"), {
        code: "user_already_exists",
      }),
    });

    render(
      <SignUpDialog
        open={true}
        onOpenChange={onOpenChange}
        onSwitchToLogin={onSwitchToLogin}
      />,
    );

    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/name/i), "User");
    await userEvent.type(screen.getByLabelText(/password/i), "user1234");
    await userEvent.click(screen.getByRole("button", { name: /sign up/i }));

    // * Sign up submitted
    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledTimes(1);
    });
    // * Dialog stays open
    expect(onOpenChange).not.toHaveBeenCalledWith(false);

    // * Error message appears
    expect(
      await screen.findByText(/email already exists/i),
    ).toBeInTheDocument();

    // * Login button appears
    expect(
      await screen.findByRole("button", { name: /log in/i }),
    ).toBeInTheDocument();

    // * User clicks the log in button
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    // * Switch to login dialog
    expect(onSwitchToLogin).toHaveBeenCalledTimes(1);
  });
});

describe("Log in", () => {
  const onOpenChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("submits credentials and closes dialog on success", async () => {
    mockSignInWithPassword.mockResolvedValueOnce({
      data: {
        user: { id: "user-123", email: "user@example.com" },
        session: { access_token: "mock-jwt" },
      },
      error: null,
    });

    render(<LogInDialog open={true} onOpenChange={onOpenChange} />);

    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "user1234");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      // * Log in submitted
      expect(mockSignInWithPassword).toHaveBeenCalledTimes(1);
      expect(mockSignInWithPassword).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "user1234",
      });
      // * Dialog closes
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it("keeps dialog open and shows a warning on invalid credentials", async () => {
    mockSignInWithPassword.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: new Error("Invalid login credentials"),
    });

    render(<LogInDialog open={true} onOpenChange={onOpenChange} />);

    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "user1234");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    // * Log in submitted
    await waitFor(() => {
      expect(mockSignInWithPassword).toHaveBeenCalledTimes(1);
    });
    // * Error message appears
    expect(
      await screen.findByText(/invalid login credentials/i),
    ).toBeInTheDocument();
    // * Dialog stays open
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
