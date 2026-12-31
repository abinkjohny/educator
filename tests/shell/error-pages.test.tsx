import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AppError from "@/app/(app)/error";
import { NotFoundContent } from "@/components/shell/not-found-content";

describe("not-found page", () => {
  it("links to every track and to the dashboard", () => {
    render(<NotFoundContent />);
    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/dsa",
      "/daa",
      "/smps",
      "/shell",
      "/dashboard",
    ]);
  });
});

describe("error page", () => {
  it("moves focus to the message, and can start the page again", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(<AppError retry={retry} />);

    expect(screen.getByRole("heading", { level: 1, name: "Something went wrong" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Go to the dashboard" })).toHaveAttribute(
      "href",
      "/dashboard",
    );

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
