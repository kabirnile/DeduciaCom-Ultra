"use client";

import React, { createContext, useContext } from "react";

const ScrollContainerContext =
  createContext<React.RefObject<HTMLDivElement | null> | null>(null);

export function ScrollContainerProvider({
  scrollRef,
  children,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  return (
    <ScrollContainerContext.Provider value={scrollRef}>
      {children}
    </ScrollContainerContext.Provider>
  );
}

export function useScrollContainer() {
  return useContext(ScrollContainerContext);
}
