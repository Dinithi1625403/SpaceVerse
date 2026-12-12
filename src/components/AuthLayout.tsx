// Share authentication layout with safe areas and keyboard-aware scrolling.
import type { ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '../theme';
import ThemeToggle from './ThemeToggle';
export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
 const { colors, ui } = useTheme();
 return <SafeAreaView style={ui.screen} edges={['top', 'bottom']}>
  <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
   <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={ui.content}>
    <View style={styles.topbar}>
     <View style={ui.row}><View style={ui.iconWell}><Feather name="compass" size={26} color={colors.secondary} accessible={false} /></View><Text style={[ui.heading, { letterSpacing: -1 }]}>orbit<Text style={{ color: colors.secondary }}>.</Text></Text></View>
     <ThemeToggle />
    </View>
    <View style={[styles.hero, { backgroundColor: colors.placeholder }]}>
     <Image source={require('../../assets/images/saturn.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover" accessible={false} />
     <View style={[styles.overlay, { backgroundColor: colors.overlay, backgroundImage: colors.imageGradient }]}>
      <Text style={[ui.label, { color: colors.imageAccent }]}>SPACE. SCIENCE. POSSIBILITY.</Text>
      <Text style={[ui.title, { color: colors.onImage }]}>Discover the universe.</Text><Text style={[ui.body, { color: colors.onImage }]}>Capture your thoughts.</Text>
     </View>
    </View>
    <View style={[ui.panel, { gap: spacing.md }]}>
     <View style={{ gap: spacing.sm }}><Text accessibilityRole="header" style={ui.heading}>{title}</Text><Text style={ui.body}>{subtitle}</Text></View>
     {children}
    </View>
   </ScrollView>
  </KeyboardAvoidingView>
 </SafeAreaView>;
}
const styles = StyleSheet.create({
 topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
 hero: { borderRadius: radius.lg, overflow: 'hidden' },
 overlay: { padding: spacing.lg, minHeight: 174, justifyContent: 'flex-end', gap: spacing.sm },
});
