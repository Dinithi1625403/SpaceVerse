// Validate registration input and return successful registrations to sign-in.
import { useRef, useState } from 'react';
import { Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../navigation/types';
import AuthLayout from '../../../components/AuthLayout';
import AppInput from '../../../components/AppInput';
import AppButton from '../../../components/AppButton';
import { useTheme } from '../../../theme';
import { registerUser } from '../services/authApi';
import { validateRegistration, type FieldErrors } from '../utils/validation';
import type { RegistrationInput } from '../types';
const fields = [
 { key: 'firstName', label: 'First name', icon: 'user' },
 { key: 'lastName', label: 'Last name', icon: 'user' },
 { key: 'username', label: 'Username', icon: 'at-sign' },
 { key: 'email', label: 'Email', icon: 'mail' },
 { key: 'password', label: 'Password', icon: 'lock' },
 { key: 'confirmPassword', label: 'Confirm password', icon: 'lock' },
] as const;
export default function RegisterScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
 const { ui } = useTheme();
 const [form, setForm] = useState<RegistrationInput>({ firstName: '', lastName: '', username: '', email: '', password: '', confirmPassword: '' });
 const [errors, setErrors] = useState<FieldErrors<RegistrationInput>>({});
 const [error, setError] = useState('');
 const [loading, setLoading] = useState(false);
 const submitting = useRef(false);
 async function submit() {
  if (submitting.current) return;
  const next = validateRegistration(form); setErrors(next); setError('');
  if (Object.keys(next).length) return;
  submitting.current = true; setLoading(true);
  try { await registerUser(form); navigation.replace('Login', { registered: true }); }
  catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to register.'); }
  finally { submitting.current = false; setLoading(false); }
 }
 return <AuthLayout title="Begin your journey" subtitle="Create a demo explorer profile.">
  <Text style={ui.body}>Demo only: DummyJSON simulates registration. New accounts are not stored and cannot be used to sign in.</Text>
  {fields.map(({ key, label, icon }) => <AppInput key={key} label={label} icon={icon} value={form[key]} onChangeText={value => setForm(current => ({ ...current, [key]: value }))} error={errors[key]} password={key === 'password' || key === 'confirmPassword'} keyboardType={key === 'email' ? 'email-address' : 'default'} autoCapitalize={key === 'firstName' || key === 'lastName' ? 'words' : 'none'} editable={!loading} />)}
  <Text style={ui.caption}>Use at least 8 characters for your password. Enter the same password in both fields.</Text>
  {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
  <AppButton title="Create demo profile" icon="user-plus" onPress={() => void submit()} loading={loading} />
  <AppButton title="Back to Sign In" icon="arrow-left" secondary disabled={loading} onPress={() => navigation.goBack()} />
 </AuthLayout>;
}
