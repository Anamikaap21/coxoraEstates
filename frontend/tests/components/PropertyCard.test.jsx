import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import PropertyCard from "../../src/components/property/PropertyCard";
import { AuthContext } from "../../src/context/AuthContext";

const renderWithProviders = (ui) =>
  render(
    <MemoryRouter>
      <AuthContext.Provider
        value={{ isAuthenticated: false, isAdmin: false, user: null }}
      >
        {ui}
      </AuthContext.Provider>
    </MemoryRouter>
  );

describe("PropertyCard", () => {
  it("renders sale property details and Book Property link", () => {
    const property = {
      _id: "prop1",
      propertyCode: "CX-PROP-000001",
      title: "Emerald Horizon Villa",
      slug: "emerald-horizon-villa",
      listingPurpose: "sale",
      price: 25000000,
      city: "Gurugram",
      locality: "DLF Phase 5",
      bedrooms: 4,
      bathrooms: 4,
      carpetArea: 3400,
      areaUnit: "sq.ft",
      availabilityStatus: "available",
      category: { name: "Villas", propertyTypeGroup: "residential" },
      images: [],
    };

    renderWithProviders(<PropertyCard property={property} />);
    expect(screen.getByText("Emerald Horizon Villa")).toBeInTheDocument();
    expect(screen.getByText("CX-PROP-000001")).toBeInTheDocument();
    expect(screen.getByText("₹2.50 Cr")).toBeInTheDocument();
    expect(screen.getByText("4 BHK")).toBeInTheDocument();
    expect(screen.getByText("Book Property")).toBeInTheDocument();
  });

  it("omits bedroom count for plot properties", () => {
    const plot = {
      _id: "prop2",
      propertyCode: "CX-PROP-000002",
      title: "Corner Residential Plot",
      slug: "corner-residential-plot",
      listingPurpose: "sale",
      price: 12000000,
      city: "Noida",
      locality: "Sector 150",
      bedrooms: 0,
      bathrooms: 0,
      carpetArea: 500,
      areaUnit: "sq.yd",
      availabilityStatus: "available",
      category: { name: "Plots and Land", propertyTypeGroup: "plot" },
      images: [],
    };

    renderWithProviders(<PropertyCard property={plot} />);
    expect(screen.queryByText(/Beds/i)).not.toBeInTheDocument();
  });
});
