"use client";

import { createContext, useContext } from "react";

const PreviewModeContext = createContext<boolean>(false);
const PreviewActiveContext = createContext<boolean>(false);

export const PreviewModeProvider = PreviewModeContext.Provider;
export const PreviewActiveProvider = PreviewActiveContext.Provider;

export function useIsPreview(): boolean {
  return useContext(PreviewModeContext);
}

export function useIsPreviewActive(): boolean {
  return useContext(PreviewActiveContext);
}
