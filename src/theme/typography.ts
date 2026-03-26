// Minimum fontSize 14, body at 16 for blue-collar readability.
// Increased lineHeight for Korean text rendering.
export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 40 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 32 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 28 },
  bodyLarge: { fontSize: 18, fontWeight: '400' as const, lineHeight: 28 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 26 },
  bodyMedium: { fontSize: 16, fontWeight: '500' as const, lineHeight: 26 },
  small: { fontSize: 14, fontWeight: '400' as const, lineHeight: 22 },
  smallMedium: { fontSize: 14, fontWeight: '500' as const, lineHeight: 22 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
};
