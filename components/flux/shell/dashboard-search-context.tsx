"use client";

import * as React from "react";

interface DashboardSearchContextValue {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const DashboardSearchContext =
  React.createContext<DashboardSearchContextValue | null>(null);

export function DashboardSearchProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <DashboardSearchContext.Provider
      value={{ searchQuery, setSearchQuery, searchInputRef }}
    >
      {children}
    </DashboardSearchContext.Provider>
  );
}

export function useDashboardSearch() {
  const ctx = React.useContext(DashboardSearchContext);
  if (!ctx) {
    throw new Error(
      "useDashboardSearch must be used inside DashboardSearchProvider",
    );
  }
  return ctx;
}
