// Validate credentials and publish the profile after session storage succeeds.
import { useRef, useState } from 'react';
import { Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../navigation/types';
import AuthLayout from '../../../components/AuthLayout';
import AppInput from '../../../components/AppInput';
import AppButton from '../../../components/AppButton';
import { useTheme } from '../../../theme';
import { useAppDispatch } from '../../../store/hooks';
import { setAuthenticatedUser } from '../authSlice';
import { signInSession } from '../services/authSession';
import { validateLogin, type FieldErrors, type LoginInput } from '../utils/validation';
export default function LoginScreen({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
 const { ui } = useTheme();
 const [username, setUsername] = useState('');
 const [password, setPassword] = useState('');
 const [errors, setErrors] = useState<FieldErrors<LoginInput>>({});
 const [error, setError] = useState('');
 const [loading, setLoading] = useState(false);
 const submitting = useRef(false);
 const dispatch = useAppDispatch();
 async function handleLogin() {
  if (submitting.current) return;
  const next = validateLogin({ username, password }); setErrors(next); setError('');
  if (Object.keys(next).length) return;
  submitting.current = true; setLoading(true);
  try {
   const user = await signInSession(username.trim(), password);
   dispatch(setAuthenticatedUser(user));
  }
  catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to sign in.'); }
  finally { submitting.current = false; setLoading(false); }
 }
 return <AuthLayout title="Welcome back, explorer" subtitle="Your next discovery starts here.">
  {route.params?.registered && <Text style={ui.body}>Registration simulated successfully. The account was not saved. Sign in with an existing demo account.</Text>}
  <AppInput label="Username" icon="user" value={username} onChangeText={setUsername} error={errors.username} editable={!loading} autoComplete="username" />
  <AppInput label="Password" icon="lock" password value={password} onChangeText={setPassword} error={errors.password} editable={!loading} autoComplete="current-password" onSubmitEditing={() => void handleLogin()} />
  {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
  <AppButton title="Sign In" icon="arrow-right" loading={loading} onPress={() => void handleLogin()} />
  <Text style={[ui.caption, { textAlign: 'center' }]}>Demo account: emilys / emilyspass</Text>
  <AppButton title="Create an account" icon="user-plus" secondary disabled={loading} onPress={() => navigation.navigate('Register')} />
 </AuthLayout>;
}
