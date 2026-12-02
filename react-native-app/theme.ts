import { Platform } from 'react-native';

// Shared visual language for workspace screens, forms and dialogs.
export const displayFont = Platform.OS === 'web' ? 'Inter, system-ui, sans-serif' : undefined;
export const palette = {
  "canvas": "#F1E7FF",
  "surface": "#FEFCFF",
  "field": "#FCFAFF",
  "ink": "#1C092C",
  "muted": "#79628F",
  "accent": "#7600CF",
  "border": "#DFC9F6",
  "fieldBorder": "#D2BCE8",
  "divider": "#E7D6F7",
  "tint": "#F0D9FF",
  "secondary": "#E8CAFF",
  "secondaryInk": "#7100C3",
  "primary": "#B8FC24",
  "primaryInk": "#1C082C",
  "danger": "#A20B37",
  "dangerTint": "#FBE8F0",
  "success": "#0F7B52",
  "successTint": "#E3F8EF",
  "warning": "#9A5B08",
  "warningTint": "#FEF6E6"
} as const;
