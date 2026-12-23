import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getPublicSettings } from "../services/settingsService";

const DEFAULT_SETTINGS = {
  companyName: "Coxora Estates",
  companyTagline: "Direct Luxury & Verified Real Estate",
  companyDescription:
    "Coxora Estates directly curates, verifies, and manages residential and commercial real estate transactions with transparency and dedicated concierge care.",
  logoUrl: "/logo.jpg",
  contactPhone: "",
  whatsappNumber: "",
  supportEmail: "",
  officeAddress: "",
  businessHours: "",
  socialLinks: {},
  mapLocation: {},
  bookingInstructions: "",
  propertySettings: {
    defaultCurrency: "INR",
    defaultAreaUnit: "sq.ft",
  },
  websiteContent: {
    heroHeading: "Discover Exceptional Properties. Experience Extraordinary Living.",
    heroSubheading:
      "Find your perfect home, investment, or rental with Coxora Estates — your trusted destination for premium real estate.",
  },
};

export const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: false,
  refreshSettings: async () => {},
});

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await getPublicSettings();
      if (data) {
        setSettings((prev) => ({ ...prev, ...data }));
      }
    } catch {
      // Fallback safely to defaults if backend is offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
