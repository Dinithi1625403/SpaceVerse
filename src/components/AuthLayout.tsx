import type { ReactNode } from 'react';
import { ImageBackground, KeyboardAvoidingView, Platform, ScrollView, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '../theme';
import ThemeToggle from './ThemeToggle';
export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
 const { colors, ui } = useTheme();
 return <SafeAreaView style={ui.screen} edges={['top', 'bottom']}>
  <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
   <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
    <View style={{ alignItems: 'flex-end' }}><ThemeToggle /></View>
    <ImageBackground source={require('../../assets/images/saturn.jpg')} imageStyle={{ borderRadius: radius.md }} style={[styles.hero, { backgroundColor: colors.placeholder }]}>
     <View style={[styles.overlay, { backgroundColor: colors.overlay }]}><Text style={[ui.label, { color: colors.imageAccent }]}>A UNIVERSE TO DISCOVER</Text><Text style={[styles.brand, { color: colors.onImage }]}>orbit<Text style={{ color: colors.imageAccent }}>.</Text></Text></View>
    </ImageBackground>
    <Text style={ui.heading}>{title}</Text><Text style={ui.body}>{subtitle}</Text>
    {children}
   </ScrollView>
  </KeyboardAvoidingView>
 </SafeAreaView>;
}
const styles = StyleSheet.create({
 hero: { height: 200, justifyContent: 'flex-end', borderRadius: radius.md, overflow: 'hidden' },
 overlay: { padding: spacing.lg },
 brand: { fontSize: 48, fontWeight: '700', letterSpacing: -2 },
});
