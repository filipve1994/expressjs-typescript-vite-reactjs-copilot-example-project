import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { App } from "./App";

vi.mock("@/auth/keycloak", () => ({ initializeAuth: async () => false, login: vi.fn(), logout: vi.fn(), getUser: () => undefined, getRoles: () => [] }));

describe("Resume Studio", () => {
  it("shows the Keycloak sign-in entry point", async () => {
    render(<App />);
    expect(await screen.findByRole("button", { name: "Continue with Keycloak" })).toBeInTheDocument();
  });
});
