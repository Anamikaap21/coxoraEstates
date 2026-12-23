import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Input from "../../src/components/common/Input";
import Modal from "../../src/components/common/Modal";
import EnquiryForm from "../../src/components/forms/EnquiryForm";
import BookingForm from "../../src/components/forms/BookingForm";
import PropertyForm from "../../src/components/forms/PropertyForm";
import AuthModal from "../../src/components/auth/AuthModal";
import Navbar from "../../src/components/website/Navbar";
import AdminSidebar from "../../src/components/admin/AdminSidebar";
import HeroSection from "../../src/components/website/HeroSection";
import PageHeroBanner from "../../src/components/website/PageHeroBanner";
import AuthLayout from "../../src/layouts/AuthLayout";
import AdminLogin from "../../src/pages/auth/AdminLogin";
import {
  AdminAuthContext,
  AuthContext,
  AuthProvider,
} from "../../src/context/AuthContext";
import { SettingsContext } from "../../src/context/SettingsContext";
import useAdminAuth from "../../src/hooks/useAdminAuth";
import useAuth from "../../src/hooks/useAuth";
import * as authService from "../../src/services/authService";
import * as documentService from "../../src/services/documentService";
import { getActiveScrollLockCount } from "../../src/utils/scrollLock";
import {
  extractFieldErrors,
  isValidAadhaar,
  isValidIndianPin,
  isValidMobileNumber,
  isValidPersonName,
  isValidSafeHttpUrl,
  normalizeMobileNumber,
} from "../../src/utils/validation";
import { propertySchema } from "../../src/validations/propertySchema";

describe("Admin Login Bright Theme & Complete Validation Suite", () => {
  it("renders bright daylight luxury villa background on /admin/login", () => {
    render(
      <MemoryRouter initialEntries={["/admin/login"]}>
        <AdminAuthContext.Provider
          value={{
            user: null,
            loading: false,
            isAuthenticated: false,
            isAdmin: false,
            adminLogin: async () => ({}),
            ensureAdminSession: async () => null,
          }}
        >
          <Routes>
            <Route element={<AuthLayout />}>
              <Route path="/admin/login" element={<AdminLogin />} />
            </Route>
          </Routes>
        </AdminAuthContext.Provider>
      </MemoryRouter>
    );

    const bgImg = screen.getByAltText("Coxora Estates Operations Console");
    expect(bgImg).toHaveAttribute(
      "src",
      "/images/backgrounds/bg-admin-login-bright.webp"
    );
    expect(screen.getByText("Admin Portal Sign In")).toBeInTheDocument();
  });

  it("renders accessible error state and red asterisk on Input component", () => {
    render(
      <Input
        label="Mobile Number"
        name="mobile"
        required
        error="Please enter a valid 10-digit Indian mobile number."
      />
    );

    const input = screen.getByLabelText(/Mobile Number/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter a valid 10-digit Indian mobile number."
    );
  });

  it("validates Indian mobile numbers, Unicode person names, PIN codes, Aadhaar, and safe URLs", () => {
    expect(isValidPersonName("Aarav Sharma")).toBe(true);
    expect(isValidPersonName("José-María O'Connor")).toBe(true);
    expect(isValidPersonName("Rhea123")).toBe(false);
    expect(isValidPersonName("   ")).toBe(false);

    expect(isValidMobileNumber("9876543210")).toBe(true);
    expect(isValidMobileNumber("+91 98765-43210")).toBe(true);
    expect(normalizeMobileNumber("9876543210")).toBe("+919876543210");
    expect(isValidMobileNumber("5123456789")).toBe(false);
    expect(isValidMobileNumber("98765")).toBe(false);

    expect(isValidIndianPin("201310")).toBe(true);
    expect(isValidIndianPin("011001")).toBe(false);

    expect(isValidSafeHttpUrl("https://coxoraestates.com")).toBe(true);
    expect(isValidSafeHttpUrl("javascript:alert(1)")).toBe(false);

    expect(isValidAadhaar("234567890123")).toBe(false);

    expect(
      extractFieldErrors({
        errors: { email: "Invalid email", mobile: "Invalid mobile" },
      })
    ).toEqual({ email: "Invalid email", mobile: "Invalid mobile" });
  });

  it("shows inline validation errors in EnquiryForm on invalid submit", async () => {
    render(
      <MemoryRouter>
        <EnquiryForm />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /Submit Enquiry/i }));

    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(4);
    });
    expect(screen.getByText("Full name is required.")).toBeInTheDocument();
    expect(screen.getByText("Email address is required.")).toBeInTheDocument();
  });

  it("enforces conditional price, rent, floor, and PIN checks on propertySchema", () => {
    const res = propertySchema.safeParse({
      title: "Luxury Residence",
      category: "cat123",
      listingPurpose: "rent",
      shortDescription: "Sunlit furnished flat in Noida Sector 150.",
      description:
        "Fully furnished modern residence overlooking landscaped gardens.",
      monthlyRent: 0,
      city: "Noida",
      state: "UP",
      locality: "Sector 150",
      fullAddress: "Plot 12, Sector 150, Noida",
      pinCode: "001234",
      carpetArea: 0,
      builtUpArea: 0,
      floorNumber: 15,
      totalFloors: 10,
      videoUrl: "javascript:void(0)",
    });

    expect(res.success).toBe(false);
    const paths = res.error.issues.map((i) => i.path[0]);
    expect(paths).toContain("monthlyRent");
    expect(paths).toContain("pinCode");
    expect(paths).toContain("carpetArea");
    expect(paths).toContain("floorNumber");
    expect(paths).toContain("videoUrl");
  });

  it("removes Developer Name & Project Name from PropertyForm UI and omits them from submission payload", async () => {
    const onSubmitMock = vi.fn();
    render(
      <PropertyForm
        categories={[{ _id: "cat1", name: "Villas", propertyTypeGroup: "residential" }]}
        initialData={{
          title: "Sunlit Courtyard Home",
          category: "cat1",
          listingPurpose: "sale",
          shortDescription: "Bright sunlit luxury villa residence.",
          description: "Spacious sunlit architectural residence with gardens.",
          builderName: "Historical Builder",
          projectName: "Historical Project",
          price: 15000000,
          city: "Noida",
          state: "UP",
          locality: "Sector 150",
          fullAddress: "Plot 12, Sector 150, Noida",
          carpetArea: 2200,
          areaUnit: "sq.ft",
          furnishingStatus: "unfurnished",
          constructionStatus: "ready_to_move",
          publicationStatus: "draft",
          availabilityStatus: "available",
        }}
        onSubmit={onSubmitMock}
      />
    );

    expect(screen.queryByLabelText(/Developer Name/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Project Name/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Save Property/i }));
    await waitFor(() => expect(onSubmitMock).toHaveBeenCalledTimes(1));

    const payload = onSubmitMock.mock.calls[0][0];
    expect(payload).not.toHaveProperty("builderName");
    expect(payload).not.toHaveProperty("projectName");
  });

  it("freezes both document body and admin scroll container when nested modals open and restores on close", () => {
    function NestedModalHarness() {
      const [outerOpen, setOuterOpen] = useState(false);
      const [innerOpen, setInnerOpen] = useState(false);
      return (
        <div>
          <main id="admin-main-scroll" data-scroll-lock-target="true">
            <button type="button" onClick={() => setOuterOpen(true)}>
              Open Outer
            </button>
          </main>
          <Modal
            isOpen={outerOpen}
            onClose={() => setOuterOpen(false)}
            title="Outer Modal"
          >
            <button type="button" onClick={() => setInnerOpen(true)}>
              Open Inner
            </button>
            <Modal
              isOpen={innerOpen}
              onClose={() => setInnerOpen(false)}
              title="Inner Confirm"
            >
              <p>Inner Body</p>
            </Modal>
          </Modal>
        </div>
      );
    }

    render(<NestedModalHarness />);
    const adminMain = document.getElementById("admin-main-scroll");
    expect(getActiveScrollLockCount()).toBe(0);

    fireEvent.click(screen.getByText("Open Outer"));
    expect(getActiveScrollLockCount()).toBe(1);
    expect(document.body.style.overflow).toBe("hidden");
    expect(adminMain.style.overflowY).toBe("hidden");

    // Open nested modal
    fireEvent.click(screen.getByText("Open Inner"));
    expect(getActiveScrollLockCount()).toBe(2);

    // Closing inner keeps background frozen!
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText("Inner Body")).not.toBeInTheDocument();
    expect(getActiveScrollLockCount()).toBe(1);
    expect(document.body.style.overflow).toBe("hidden");
    expect(adminMain.style.overflowY).toBe("hidden");

    // Closing outer unlocks and restores cleanly
    fireEvent.keyDown(document, { key: "Escape" });
    expect(getActiveScrollLockCount()).toBe(0);
    expect(document.body.style.overflow).toBe("");
    expect(adminMain.style.overflowY).toBe("");
  });

  it("automatically authenticates customer after signup, closes AuthModal, and shows customer name in Navbar", async () => {
    function AuthHarness() {
      const [user, setUser] = useState(null);
      const [isOpen, setIsOpen] = useState(false);
      const [mode, setMode] = useState("login");

      const register = async (payload) => {
        const created = {
          _id: "cust-new",
          fullName: payload.fullName,
          email: payload.email,
          role: "customer",
          isEmailVerified: false,
        };
        setUser(created);
        return created;
      };

      return (
        <MemoryRouter>
          <SettingsContext.Provider value={{ settings: {} }}>
            <AuthContext.Provider
              value={{
                user,
                loading: false,
                isAuthenticated: Boolean(user),
                isAdmin: false,
                authModal: { isOpen, mode, returnTo: null, subtitle: "" },
                openAuthModal: ({ mode: nextMode = "login" } = {}) => {
                  setMode(nextMode);
                  setIsOpen(true);
                },
                closeAuthModal: () => setIsOpen(false),
                switchAuthModalMode: (m) => setMode(m),
                consumeAuthSuccess: async () => {
                  setIsOpen(false);
                  return null;
                },
                register,
                logout: async () => setUser(null),
              }}
            >
              <Navbar />
              <AuthModal />
            </AuthContext.Provider>
          </SettingsContext.Provider>
        </MemoryRouter>
      );
    }

    render(<AuthHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));
    expect(screen.getByRole("dialog", { name: /Create Customer Account/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Riya Kapoor" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "riya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
      target: { value: "+91 9876543210" },
    });
    fireEvent.change(screen.getByLabelText(/Password \(Min 6 characters\)/i), {
      target: { value: "Ab#12c" },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: "Ab#12c" },
    });
    fireEvent.click(screen.getByRole("checkbox"));

    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: /Create Customer Account/i })
      ).not.toBeInTheDocument();
    });

    expect(screen.getByRole("button", { name: "Customer account menu" })).toHaveTextContent(
      "Riya"
    );
    expect(screen.queryByRole("button", { name: "Login" })).not.toBeInTheDocument();
    expect(getActiveScrollLockCount()).toBe(0);
  });

  it("constrains AuthModal height cleanly with sticky header and allows scrolling inside signup body", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: null,
            loading: false,
            isAuthenticated: false,
            isAdmin: false,
            authModal: { isOpen: true, mode: "signup", returnTo: null, subtitle: "" },
            openAuthModal: vi.fn(),
            closeAuthModal: vi.fn(),
            switchAuthModalMode: vi.fn(),
            consumeAuthSuccess: vi.fn(),
            register: vi.fn(),
            login: vi.fn(),
          }}
        >
          <AuthModal />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    const dialog = screen.getByRole("dialog", { name: /Create Customer Account/i });
    const panel = dialog.querySelector('[data-modal-content="true"]');
    const scrollBody = dialog.querySelector('[data-modal-scroll="true"]');

    expect(panel.className).toContain("cx-modal-panel");
    expect(panel.className).toContain("min-h-0");
    expect(panel.className).toContain("md:flex-row");
    expect(panel.className).not.toContain("md:grid");

    expect(scrollBody.className).toContain("flex-1");
    expect(scrollBody.className).toContain("min-h-0");
    expect(scrollBody.className).toContain("overflow-y-auto");
    expect(scrollBody.className).toContain("overflow-x-hidden");

    const createBtn = screen.getByRole("button", { name: "Create Account" });
    const termsCheckbox = screen.getByRole("checkbox");
    expect(scrollBody.contains(createBtn)).toBe(true);
    expect(scrollBody.contains(termsCheckbox)).toBe(true);

    // Simulate overflowing modal body in JSDOM and verify scrollLock lets wheel through inside scrollBody
    Object.defineProperty(scrollBody, "scrollHeight", { configurable: true, value: 820 });
    Object.defineProperty(scrollBody, "clientHeight", { configurable: true, value: 460 });

    const innerWheel = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: 80 });
    createBtn.dispatchEvent(innerWheel);
    expect(innerWheel.defaultPrevented).toBe(false);

    const backdropWheel = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: 80 });
    dialog.dispatchEvent(backdropWheel);
    expect(backdropWheel.defaultPrevented).toBe(true);
  });

  it("isolates customer and admin sessions completely inside AuthProvider", async () => {
    const getMeSpy = vi.spyOn(authService, "getMe").mockRejectedValue(new Error("No customer"));
    const getAdminMeSpy = vi
      .spyOn(authService, "getAdminMe")
      .mockRejectedValue(new Error("No admin"));
    const registerSpy = vi.spyOn(authService, "register").mockResolvedValue({
      user: { _id: "c1", fullName: "Neha Singh", email: "neha@example.com", role: "customer" },
      accessToken: "cust-token",
    });
    const adminLoginSpy = vi.spyOn(authService, "adminLogin").mockResolvedValue({
      user: { _id: "a1", fullName: "Chief Admin", email: "admin@coxora.com", role: "super_admin" },
      accessToken: "adm-token",
    });
    const logoutSpy = vi.spyOn(authService, "logout").mockResolvedValue(undefined);
    const adminLogoutSpy = vi.spyOn(authService, "adminLogout").mockResolvedValue(undefined);

    function IsolationProbe() {
      const cust = useAuth();
      const adm = useAdminAuth();
      return (
        <div>
          <span data-testid="cust-name">{cust.user?.fullName || "anon"}</span>
          <span data-testid="cust-is-admin">{String(cust.isAdmin)}</span>
          <span data-testid="adm-name">{adm.user?.fullName || "none"}</span>
          <button
            type="button"
            onClick={() =>
              cust.register({
                fullName: "Neha Singh",
                email: "neha@example.com",
                mobile: "+919876543210",
                password: "StrongPassword#2026",
                confirmPassword: "StrongPassword#2026",
                consentAccepted: true,
              })
            }
          >
            Cust Register
          </button>
          <button
            type="button"
            onClick={() =>
              adm.adminLogin({
                email: "admin@coxora.com",
                password: "AdminPassword#2026",
              })
            }
          >
            Adm Login
          </button>
          <button type="button" onClick={() => cust.logout()}>
            Cust Logout
          </button>
          <button type="button" onClick={() => adm.logout()}>
            Adm Logout
          </button>
        </div>
      );
    }

    try {
      render(
        <MemoryRouter>
          <AuthProvider>
            <IsolationProbe />
          </AuthProvider>
        </MemoryRouter>
      );

      await waitFor(() => expect(screen.getByTestId("cust-name")).toHaveTextContent("anon"));
      expect(screen.getByTestId("adm-name")).toHaveTextContent("none");

      fireEvent.click(screen.getByText("Cust Register"));
      await waitFor(() =>
        expect(screen.getByTestId("cust-name")).toHaveTextContent("Neha Singh")
      );
      expect(screen.getByTestId("adm-name")).toHaveTextContent("none");
      expect(screen.getByTestId("cust-is-admin")).toHaveTextContent("false");

      fireEvent.click(screen.getByText("Adm Login"));
      await waitFor(() =>
        expect(screen.getByTestId("adm-name")).toHaveTextContent("Chief Admin")
      );
      expect(screen.getByTestId("cust-name")).toHaveTextContent("Neha Singh");

      // Customer logout preserves admin session
      fireEvent.click(screen.getByText("Cust Logout"));
      await waitFor(() =>
        expect(screen.getByTestId("cust-name")).toHaveTextContent("anon")
      );
      expect(screen.getByTestId("adm-name")).toHaveTextContent("Chief Admin");

      fireEvent.click(screen.getByText("Adm Logout"));
      await waitFor(() =>
        expect(screen.getByTestId("adm-name")).toHaveTextContent("none")
      );
    } finally {
      getMeSpy.mockRestore();
      getAdminMeSpy.mockRestore();
      registerSpy.mockRestore();
      adminLoginSpy.mockRestore();
      logoutSpy.mockRestore();
      adminLogoutSpy.mockRestore();
    }
  });

  it("rejects 5-character passwords and accepts 6-character passwords in SignupForm", async () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: null,
            loading: false,
            isAuthenticated: false,
            isAdmin: false,
            authModal: { isOpen: true, mode: "signup", returnTo: null, subtitle: "" },
            openAuthModal: vi.fn(),
            closeAuthModal: vi.fn(),
            switchAuthModalMode: vi.fn(),
            consumeAuthSuccess: vi.fn(),
            register: vi.fn(),
            login: vi.fn(),
          }}
        >
          <AuthModal />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText(/Password \(Min 6 characters\)/i);
    fireEvent.change(passwordInput, { target: { value: "Ab#12" } });
    fireEvent.blur(passwordInput);

    await waitFor(() => {
      expect(
        screen.getByText(/Password must contain at least 6 characters/i)
      ).toBeInTheDocument();
    });

    fireEvent.change(passwordInput, { target: { value: "Ab#12c" } });
    fireEvent.blur(passwordInput);

    await waitFor(() => {
      expect(
        screen.queryByText(/Password must contain at least 6 characters/i)
      ).not.toBeInTheDocument();
    });
  });

  it("renders BookingForm mandatory document slots, blocks missing uploads, and submits FormData when complete", async () => {
    const reqSpy = vi
      .spyOn(documentService, "getDocumentRequirements")
      .mockResolvedValue([
        {
          documentType: "identity_proof",
          label: "Government-Accepted Identity Proof",
          description: "Passport, Driving License, Voter ID, or Aadhaar.",
          acceptedAlternatives: ["Passport", "Driving License", "Voter ID", "Aadhaar"],
          acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
          maxFileSizeMb: 10,
          isRequired: true,
        },
        {
          documentType: "address_proof",
          label: "Current Address Proof",
          description: "Utility bill or bank statement.",
          acceptedAlternatives: ["Utility Bill", "Bank Statement"],
          acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
          maxFileSizeMb: 10,
          isRequired: true,
        },
      ]);

    const onSubmitBooking = vi.fn().mockResolvedValue(undefined);
    const property = {
      _id: "prop123",
      propertyCode: "CX-PROP-000123",
      title: "The Aurelia Residence",
      listingPurpose: "sale",
      price: 24500000,
      city: "Noida",
      state: "Uttar Pradesh",
      locality: "Sector 150",
      category: { _id: "cat1", name: "Apartments" },
      images: [],
    };

    try {
      render(
        <MemoryRouter>
          <AuthContext.Provider
            value={{
              user: {
                _id: "u1",
                fullName: "Aarav Sharma",
                email: "aarav@example.com",
                mobile: "+919876543210",
                address: "14 Green Park",
                city: "Noida",
                state: "Uttar Pradesh",
                pinCode: "201310",
                role: "customer",
              },
              loading: false,
              isAuthenticated: true,
              isAdmin: false,
            }}
          >
            <BookingForm property={property} onSubmitBooking={onSubmitBooking} />
          </AuthContext.Provider>
        </MemoryRouter>
      );

      await waitFor(() =>
        expect(
          screen.getByText("Required Documents for Property Booking")
        ).toBeInTheDocument()
      );
      expect(screen.getByText("0 of 2")).toBeInTheDocument();

      // Accept consent but omit documents -> blocked inline
      fireEvent.click(screen.getByRole("checkbox"));
      fireEvent.click(screen.getByRole("button", { name: "Submit Booking Request" }));

      await waitFor(() => {
        expect(
          screen.getByText("Government-Accepted Identity Proof is required.")
        ).toBeInTheDocument();
        expect(
          screen.getByText("Current Address Proof is required.")
        ).toBeInTheDocument();
      });
      expect(onSubmitBooking).not.toHaveBeenCalled();

      // Upload valid PDF files for both required slots
      const idFile = new File(["%PDF-1.4\n%test"], "passport.pdf", {
        type: "application/pdf",
      });
      const addrFile = new File(["%PDF-1.4\n%test"], "utility.pdf", {
        type: "application/pdf",
      });

      fireEvent.change(
        screen.getByLabelText(/Upload Government-Accepted Identity Proof/i),
        { target: { files: [idFile] } }
      );
      fireEvent.change(screen.getByLabelText(/Upload Current Address Proof/i), {
        target: { files: [addrFile] },
      });

      await waitFor(() => expect(screen.getByText("2 of 2")).toBeInTheDocument());

      fireEvent.click(screen.getByRole("button", { name: "Submit Booking Request" }));
      await waitFor(() => expect(onSubmitBooking).toHaveBeenCalledTimes(1));

      const submittedArg = onSubmitBooking.mock.calls[0][0];
      expect(submittedArg instanceof FormData).toBe(true);
      expect(submittedArg.getAll("documents")).toHaveLength(2);
    } finally {
      reqSpy.mockRestore();
    }
  });

  it("removes Website Content Management from AdminSidebar and renders natural bright HeroSection/PageHeroBanner images", () => {
    render(
      <MemoryRouter>
        <SettingsContext.Provider value={{ settings: {} }}>
          <AdminSidebar open={false} onClose={vi.fn()} onLogout={vi.fn()} />
          <HeroSection categories={[]} banners={[]} />
          <PageHeroBanner
            title="Properties for Sale"
            subtitle="Bright daylight residences."
            backgroundImage="/images/backgrounds/bg-buy-residences.webp"
          />
        </SettingsContext.Provider>
      </MemoryRouter>
    );

    expect(screen.queryByText("Website Content")).not.toBeInTheDocument();

    const heroImg = screen.getByAltText(
      "Exceptional Properties. Extraordinary Living."
    );
    expect(heroImg.className).toContain("opacity-100");
    expect(heroImg.className).not.toContain("opacity-4");
    const heroHeading = screen.getByRole("heading", {
      name: "Exceptional Properties. Extraordinary Living.",
    });
    expect(heroHeading.parentElement.className).not.toContain("backdrop-blur");

    const bannerImg = screen.getByAltText("Properties for Sale");
    expect(bannerImg.className).toContain("opacity-100");
    expect(bannerImg.className).not.toContain("opacity-40");
    const bannerHeading = screen.getByRole("heading", {
      name: "Properties for Sale",
    });
    expect(bannerHeading.parentElement.className).not.toContain("backdrop-blur");
  });
});
