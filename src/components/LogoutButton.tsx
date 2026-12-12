import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch } from '../store/hooks';
import { clearAuthenticatedUser } from '../features/auth/authSlice';
import { signOutSession } from '../features/auth/services/authSession';
import { useTheme } from '../theme';
export default function LogoutButton() {
 const { colors } = useTheme();
 const dispatch = useAppDispatch();
 const [busy, setBusy] = useState(false);
 const pending = useRef(false);
 async function logout() {
  if (pending.current) return;
  pending.current = true; setBusy(true);
  try {
   await signOutSession();
   dispatch(clearAuthenticatedUser());
  }
  catch (error) { Alert.alert('Logout failed', error instanceof Error ? error.message : 'Please retry.'); }
  finally { pending.current = false; setBusy(false); }
 }
 return <Pressable accessibilityRole="button" accessibilityLabel="Log out" accessibilityState={{ disabled: busy, busy }} disabled={busy} onPress={() => Alert.alert('Leave Orbit?', 'You will need to sign in again.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: () => void logout() }])} style={({ pressed }) => ({ width: 48, height: 48, borderRadius: 12, backgroundColor: pressed ? colors.elevated : colors.background, justifyContent: 'center', alignItems: 'center' })}>
  {busy ? <ActivityIndicator color={colors.secondary} /> : <Feather name="log-out" size={22} color={colors.text} />}
 </Pressable>;
}
