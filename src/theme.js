import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  config: {
    initialColorMode: "dark",
    useSystemColorMode: false,
  },
  fonts: {
    heading:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    body:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono:
      '"JetBrains Mono", "Cascadia Code", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  semanticTokens: {
    colors: {
      "canvas.bg": { default: "#F4F6F9", _dark: "#0B0F14" },
      "chrome.bg": { default: "#FFFFFF", _dark: "#11161D" },
      "pane.bg": { default: "#FFFFFF", _dark: "#0E1319" },
      "pane.subtle": { default: "#F8FAFC", _dark: "#131922" },
      "border.subtle": { default: "#DCE2EA", _dark: "#222B36" },
      "border.strong": { default: "#C2CCD9", _dark: "#303C4C" },
      "text.primary": { default: "#111827", _dark: "#E6EDF3" },
      "text.secondary": { default: "#4B5563", _dark: "#94A3B8" },
      "text.muted": { default: "#64748B", _dark: "#758295" },
      "accent.bg": { default: "#1D4ED8", _dark: "#3B82F6" },
      "accent.subtle": { default: "#EFF6FF", _dark: "rgba(59, 130, 246, 0.14)" },
      "accent.text": { default: "#1D4ED8", _dark: "#93C5FD" },
      "run.bg": { default: "#15803D", _dark: "#16A34A" },
      "run.hover": { default: "#166534", _dark: "#15803D" },
      "run.active": { default: "#14532D", _dark: "#166534" },
      "stderr.bg": { default: "#FEF2F2", _dark: "rgba(239, 68, 68, 0.08)" },
      "stderr.border": { default: "#FECACA", _dark: "rgba(239, 68, 68, 0.35)" },
      "stderr.text": { default: "#B91C1C", _dark: "#FCA5A5" },
      "status.ok.bg": { default: "#ECFDF5", _dark: "rgba(34, 197, 94, 0.14)" },
      "status.ok.text": { default: "#15803D", _dark: "#86EFAC" },
      "status.err.bg": { default: "#FEF2F2", _dark: "rgba(239, 68, 68, 0.14)" },
      "status.err.text": { default: "#B91C1C", _dark: "#FCA5A5" },
      "status.run.bg": { default: "#EFF6FF", _dark: "rgba(59, 130, 246, 0.14)" },
      "status.run.text": { default: "#1D4ED8", _dark: "#93C5FD" },
      "status.idle.bg": { default: "#F1F5F9", _dark: "rgba(148, 163, 184, 0.12)" },
      "status.idle.text": { default: "#475569", _dark: "#94A3B8" },
      "hover.surface": { default: "#F1F5F9", _dark: "#1B2330" },
    },
  },
  styles: {
    global: (props) => ({
      "html, body, #root": {
        height: "100%",
        margin: 0,
        padding: 0,
        bg: props.colorMode === "dark" ? "#0B0F14" : "#F4F6F9",
        color: props.colorMode === "dark" ? "#E6EDF3" : "#111827",
      },
      "::selection": {
        bg: props.colorMode === "dark" ? "rgba(59, 130, 246, 0.38)" : "rgba(37, 99, 235, 0.22)",
        color: props.colorMode === "dark" ? "#FFFFFF" : "#0F172A",
      },
      "*:focus-visible": {
        outline: "2px solid",
        outlineColor: props.colorMode === "dark" ? "#60A5FA" : "#2563EB",
        outlineOffset: "2px",
      },
      "*::-webkit-scrollbar": {
        width: "10px",
        height: "10px",
      },
      "*::-webkit-scrollbar-track": {
        background: "transparent",
      },
      "*::-webkit-scrollbar-thumb": {
        background: props.colorMode === "dark" ? "#2A3442" : "#CBD5E1",
        borderRadius: "999px",
        border: "2px solid transparent",
        backgroundClip: "content-box",
      },
      "*::-webkit-scrollbar-thumb:hover": {
        background: props.colorMode === "dark" ? "#3B4758" : "#94A3B8",
        backgroundClip: "content-box",
      },
    }),
  },
});

export default theme;
