// Define matching color roles for light and dark palettes throughout the app.
export type ThemeMode = 'light' | 'dark';
export interface ThemeColors {
  background: string; surface: string; elevated: string; input: string;
  primary: string; secondary: string; text: string; muted: string; border: string;
  success: string; warning: string; error: string; button: string; buttonText: string;
  disabled: string; favourite: string; placeholder: string; skeleton: string;
  modal: string; overlay: string; onImage: string; imageAccent: string;
  navigation: string; shadow: string; notes: string; gradient: string; imageGradient: string;
}
export const darkColors: ThemeColors = {
  background: '#080B18', surface: '#11182B', elevated: '#19233C', input: '#0D1426',
  primary: '#8B5CF6', secondary: '#38BDF8', text: '#F8FAFC', muted: '#94A3B8', border: '#26324A',
  success: '#34D399', warning: '#FBBF24', error: '#F87171', button: '#6D3CCF', buttonText: '#FFFFFF',
  disabled: '#64748B', favourite: '#38BDF8', placeholder: '#19233C', skeleton: '#26324A',
  modal: '#080B18', overlay: 'rgba(8,11,24,0.65)', onImage: '#F8FAFC', imageAccent: '#7DD3FC',
  navigation: '#11182B', shadow: '#000000',
  notes: '#10162B', gradient: 'linear-gradient(135deg, #19233C, #11182B)', imageGradient: 'linear-gradient(180deg, rgba(8,11,24,0.12), rgba(8,11,24,0.92))',
};
export const lightColors: ThemeColors = {
  background: '#F5F7FF', surface: '#FFFFFF', elevated: '#EDF0FA', input: '#F1F5F9',
  primary: '#6D28D9', secondary: '#0369A1', text: '#111827', muted: '#475569', border: '#D4DBEB',
  success: '#047857', warning: '#92400E', error: '#B91C1C', button: '#6D28D9', buttonText: '#FFFFFF',
  disabled: '#64748B', favourite: '#0369A1', placeholder: '#E2E8F0', skeleton: '#D4DBEB',
  modal: '#F5F7FF', overlay: 'rgba(8,11,24,0.65)', onImage: '#F8FAFC', imageAccent: '#7DD3FC',
  navigation: '#FFFFFF', shadow: '#000000',
  notes: '#EEEFFC', gradient: 'linear-gradient(135deg, #EDF0FA, #FFFFFF)', imageGradient: 'linear-gradient(180deg, rgba(8,11,24,0.12), rgba(8,11,24,0.92))',
};
