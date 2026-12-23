import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AdminLayout from "../../src/layouts/AdminLayout";
import ProfileDropdown from "../../src/components/account/ProfileDropdown";
import PropertyCard from "../../src/components/property/PropertyCard";
import Navbar from "../../src/components/website/Navbar";
import {
  AdminAuthContext,
  AuthContext,
  sanitizeReturnUrl,
} from "../../src/context/AuthContext";
import { SettingsContext } from "../../src/context/SettingsContext";

const renderWithAuth = (
  ui,
  authOverrides = {},
  initialEntries = ["/"]
) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <SettingsContext.Provider value={{ settings: {} }}>
        <AuthContext.Provider
          value={{
            user: null,
            loading: false,
            isAuthenticated: false,
            isAdmin: false,
            openAuthModal: vi.fn(),
            logout: vi.fn(),
            ...authOverrides,
          }}
        >
          {ui}
        </AuthContext.Provider>
      </SettingsContext.Provider>
    </MemoryRouter>
  );

describe("Integrated Customer Account, ProfileDropdown & AdminLayout", () => {
  it("shows Login and Sign Up buttons in Navbar before authentication", () => {
    renderWithAuth(<Navbar />);
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign Up" })).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Customer account menu")
    ).not.toBeInTheDocument();
  });

  it("shows customer first name and integrated dropdown items without Dashboard", () => {
    renderWithAuth(<Navbar />, {
      isAuthenticated: true,
      user: {
        _id: "cust1",
        fullName: "Aarav Verma",
        email: "aarav@example.com",
        role: "customer",
      },
    });

    const trigger = screen.getByRole("button", { name: "Customer account menu" });
    expect(trigger).toHaveTextContent("Aarav");

    fireEvent.click(trigger);

    expect(screen.getByText("Aarav Verma")).toBeInTheDocument();
    expect(screen.getByText("aarav@example.com")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /My Profile/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /My Bookings/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /My Documents/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /My Sell Requests/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /My Site Visits/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Wishlist/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Notifications/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Change Password/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Logout/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: /Dashboard/i })
    ).not.toBeInTheDocument();
  });

  it("closes ProfileDropdown immediately when clicking a menu item, active item, outside, Escape, popstate, or Logout", () => {
    const logoutMock = vi.fn().mockResolvedValue(undefined);
    renderWithAuth(
      <div>
        <div data-testid="outside-area">Outside Content</div>
        <ProfileDropdown unreadCount={2} />
      </div>,
      {
        isAuthenticated: true,
        logout: logoutMock,
        user: {
          fullName: "Meera Nair",
          email: "meera@example.com",
          role: "customer",
        },
      },
      ["/account/bookings"]
    );

    const trigger = screen.getByRole("button", { name: "Customer account menu" });

    // 1. Clicking an active menu option ("My Bookings" while on /account/bookings) closes immediately
    fireEvent.click(trigger);
    expect(
      screen.getByRole("menu", { name: "Account options" })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: /My Bookings/i }));
    expect(
      screen.queryByRole("menu", { name: "Account options" })
    ).not.toBeInTheDocument();

    // 2. Clicking a different menu option ("My Documents") closes immediately
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("menuitem", { name: /My Documents/i }));
    expect(
      screen.queryByRole("menu", { name: "Account options" })
    ).not.toBeInTheDocument();

    // 3. Clicking outside closes immediately
    fireEvent.click(trigger);
    fireEvent.mouseDown(screen.getByTestId("outside-area"));
    expect(
      screen.queryByRole("menu", { name: "Account options" })
    ).not.toBeInTheDocument();

    // 4. Pressing Escape closes immediately
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("menu", { name: "Account options" })
    ).not.toBeInTheDocument();

    // 5. Browser back/forward popstate closes immediately
    fireEvent.click(trigger);
    fireEvent(window, new PopStateEvent("popstate"));
    expect(
      screen.queryByRole("menu", { name: "Account options" })
    ).not.toBeInTheDocument();

    // 6. Logout closes immediately and calls logout
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("menuitem", { name: /Logout/i }));
    expect(
      screen.queryByRole("menu", { name: "Account options" })
    ).not.toBeInTheDocument();
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it("validates internal return URLs against open redirects", () => {
    expect(sanitizeReturnUrl("/account/book-property/123")).toBe(
      "/account/book-property/123"
    );
    expect(sanitizeReturnUrl("//evil.com")).toBe("/");
    expect(sanitizeReturnUrl("https://evil.com")).toBe("/");
    expect(sanitizeReturnUrl("javascript:alert(1)")).toBe("/");
  });

  it("opens auth modal when unauthenticated customer clicks Book Property or Wishlist", () => {
    const openAuthModal = vi.fn();
    const property = {
      _id: "prop99",
      propertyCode: "CX-PROP-000099",
      title: "The Ivory Heights",
      slug: "the-ivory-heights",
      listingPurpose: "sale",
      price: 15000000,
      city: "Noida",
      locality: "Sector 150",
      bedrooms: 3,
      bathrooms: 3,
      carpetArea: 2100,
      areaUnit: "sq.ft",
      availabilityStatus: "available",
      category: { name: "Apartments", propertyTypeGroup: "residential" },
      images: [],
    };

    renderWithAuth(<PropertyCard property={property} />, { openAuthModal });

    fireEvent.click(screen.getByRole("button", { name: "Book Property" }));
    expect(openAuthModal).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "login",
        returnTo: "/account/book-property/prop99",
      })
    );

    fireEvent.click(screen.getByRole("button", { name: "Toggle wishlist" }));
    expect(openAuthModal).toHaveBeenCalledTimes(2);
  });

  it("renders AdminLayout with fixed viewport sidebar, scrollable main content, and mobile drawer scroll lock", () => {
    render(
      <MemoryRouter initialEntries={["/admin/dashboard"]}>
        <SettingsContext.Provider value={{ settings: {} }}>
          <AdminAuthContext.Provider
            value={{
              isAuthenticated: true,
              isAdmin: true,
              loading: false,
              logout: vi.fn(),
              user: {
                fullName: "Super Admin",
                email: "admin@coxora.com",
                role: "super_admin",
              },
            }}
          >
            <Routes>
              <Route element={<AdminLayout />}>
                <Route
                  path="/admin/dashboard"
                  element={<div data-testid="admin-content">Dashboard Content</div>}
                />
              </Route>
            </Routes>
          </AdminAuthContext.Provider>
        </SettingsContext.Provider>
      </MemoryRouter>
    );

    const sidebar = screen.getByLabelText("Admin navigation sidebar");
    expect(sidebar.className).toContain("fixed");
    expect(sidebar.className).toContain("cx-admin-shell");

    const main = screen.getByRole("main");
    expect(main.className).toContain("flex-1");
    expect(main.className).toContain("min-h-0");
    expect(main.className).toContain("min-w-0");
    expect(main.className).toContain("overflow-y-auto");

    // Open mobile drawer and verify body scroll lock + close button restores it
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close admin sidebar" }));
    expect(document.body.style.overflow).not.toBe("hidden");
  });
});
