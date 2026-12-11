import type { ReactNode } from 'react';
import { ImageBackground, KeyboardAvoidingView, Platform, ScrollView, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, ui } from '../theme';
export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
 return <SafeAreaView style={ui.screen} edges={['top', 'bottom']}>
  <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
   <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
    <ImageBackground source={require('../../assets/images/saturn.jpg')} imageStyle={{ borderRadius: radius.md }} style={styles.hero}>
     <View style={styles.overlay}><Text style={ui.label}>A UNIVERSE TO DISCOVER</Text><Text style={styles.brand}>orbit<Text style={{ color: colors.secondary }}>.</Text></Text></View>
    </ImageBackground>
    <Text style={ui.heading}>{title}</Text><Text style={ui.body}>{subtitle}</Text>
    {children}
   </ScrollView>
  </KeyboardAvoidingView>
 </SafeAreaView>;
}
const styles = StyleSheet.create({
 hero: { height: 200, justifyContent: 'flex-end', backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden' },
 overlay: { backgroundColor: 'rgba(8,11,24,0.50)', padding: spacing.lg },
 brand: { color: colors.text, fontSize: 48, fontWeight: '700', letterSpacing: -2 },
});
