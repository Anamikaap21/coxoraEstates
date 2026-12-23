import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import WhatsAppButton from "../../src/components/website/WhatsAppButton";
import PropertySearch from "../../src/components/property/PropertySearch";
import { SettingsContext } from "../../src/context/SettingsContext";

describe("WhatsAppButton & PropertySearch", () => {
  it("renders dynamic wa.me link when WhatsApp number is configured", () => {
    render(
      <MemoryRouter>
        <SettingsContext.Provider
          value={{ settings: { whatsappNumber: "+91 98765 43210" } }}
        >
          <WhatsAppButton />
        </SettingsContext.Provider>
      </MemoryRouter>
    );

    const link = screen.getByRole("link", {
      name: /chat with coxora estates on whatsapp/i,
    });
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/919876543210?text=")
    );
  });

  it("falls back to /contact when WhatsApp number is not configured", () => {
    render(
      <MemoryRouter>
        <SettingsContext.Provider value={{ settings: { whatsappNumber: "" } }}>
          <WhatsAppButton />
        </SettingsContext.Provider>
      </MemoryRouter>
    );

    const link = screen.getByRole("link", { name: /contact coxora estates/i });
    expect(link).toHaveAttribute("href", "/contact");
  });

  it("switches between Buy, Rent, and Sell tabs", () => {
    render(
      <MemoryRouter>
        <PropertySearch categories={[]} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Sell With Coxora"));
    expect(
      screen.getByText(/List Your Property Directly With Coxora Estates/i)
    ).toBeInTheDocument();
  });
});
