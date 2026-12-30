import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { api, getToken, setToken } from '../lib/api';

const C = { bg: '#07090D', card: '#10151D', lime: '#B44CFF', cyan: '#3D8BFF', purple: '#C084FC', text: '#EDF5F7', muted: '#8A97A8', line: 'rgba(255,255,255,0.09)' };

export default function LoginScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (token) {
          await api('/auth/me', { token });
          router.replace('/home');
          return;
        }
      } catch {
        /* stay on login */
      }
      setChecking(false);
    })();
  }, [router]);

  const submit = async () => {
    setError('');
    if (mode === 'login' && (!identifier.trim() || !password)) { setError('Enter your email/username and password.'); return; }
    if (mode === 'register' && (!name.trim() || !username.trim() || !email.trim() || password.length < 8)) { setError('Fill every field. Password needs 8+ characters with upper, lower and a number.'); return; }
    setBusy(true);
    try {
      const res = mode === 'login'
        ? await api('/auth/login', { method: 'POST', body: { identifier: identifier.trim(), password }, token: null })
        : await api('/auth/register', { method: 'POST', body: { name: name.trim(), username: username.trim(), email: email.trim(), password, college: 'Independent' }, token: null });
      await setToken(res.accessToken);
      router.replace('/home');
    } catch (e: any) {
      setError(e?.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const demo = () => { setMode('login'); setIdentifier('student@dsamonster.in'); setPassword('Student@123'); setError(''); };

  if (checking) return <View style={[s.root, { justifyContent: 'center', alignItems: 'center' }]}><ActivityIndicator color={C.lime} size="large" /></View>;

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.logoRow}>
          <Image source={require('../assets/icon.png')} style={s.logo} />
          <View><Text style={s.brand}>DSA <Text style={{ color: C.lime }}>MONSTER</Text></Text><Text style={s.tag}>BECOME THE MONSTER</Text></View>
        </View>

        <View style={s.heroWrap}>
          <LinearGradient colors={['rgba(57,230,210,0.16)', 'rgba(182,255,59,0.04)', 'transparent']} style={s.heroGlow} />
          <Image source={require('../assets/hero.png')} style={s.hero} resizeMode="contain" />
        </View>
        <Text style={s.h1}>Become the <Text style={{ color: C.lime }}>Monster</Text>{'\n'}of Problem Solving.</Text>
        <Text style={s.sub}>14 RPG worlds, bilingual lessons in English & ಕನ್ನಡ, a real code judge and an AI mentor — in your pocket.</Text>

        <View style={s.card}>
          <View style={s.switchRow}>
            {(['login', 'register'] as const).map((m) => (
              <Pressable key={m} onPress={() => { setMode(m); setError(''); }} style={[s.switchBtn, mode === m && s.switchActive]}>
                <Text style={[s.switchText, mode === m && { color: '#07090D' }]}>{m === 'login' ? 'Sign in' : 'Create account'}</Text>
              </Pressable>
            ))}
          </View>

          {mode === 'register' && (
            <>
              <Text style={s.label}>Name</Text>
              <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Arjun Rao" placeholderTextColor="#5E6B7A" />
              <Text style={s.label}>Username</Text>
              <TextInput style={s.input} value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="monster_01" placeholderTextColor="#5E6B7A" />
              <Text style={s.label}>Email</Text>
              <TextInput style={s.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor="#5E6B7A" />
            </>
          )}
          {mode === 'login' && (
            <>
              <Text style={s.label}>Email or username</Text>
              <TextInput style={s.input} value={identifier} onChangeText={setIdentifier} autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="#5E6B7A" />
            </>
          )}
          <Text style={s.label}>Password</Text>
          <TextInput style={s.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" placeholderTextColor="#5E6B7A" />
          {error ? <Text style={s.error}>{error}</Text> : null}
          <Pressable style={[s.primary, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
            {busy ? <ActivityIndicator color="#07090D" /> : <Text style={s.primaryText}>{mode === 'login' ? 'Enter the universe' : 'Start your journey'}</Text>}
          </Pressable>
          {mode === 'login' && <Pressable style={s.ghost} onPress={demo}><Text style={s.ghostText}>Use demo student account</Text></Pressable>}
          <Text style={s.hint}>Demo: student@dsamonster.in / Student@123</Text>
        </View>
        <Text style={s.footer}>One account across web and mobile · shared NestJS API</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 22, paddingTop: 58, paddingBottom: 40 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 12 },
  brand: { color: C.text, fontSize: 19, fontWeight: '800', letterSpacing: -0.4 },
  tag: { color: C.muted, fontSize: 8, fontWeight: '800', letterSpacing: 2.2, marginTop: 2 },
  heroWrap: { height: 230, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  heroGlow: { position: 'absolute', width: 260, height: 260, borderRadius: 130 },
  hero: { width: 250, height: 250 },
  h1: { color: C.text, fontSize: 34, fontWeight: '800', lineHeight: 38, letterSpacing: -1.1 },
  sub: { color: C.muted, fontSize: 14, lineHeight: 22, marginTop: 10 },
  card: { backgroundColor: C.card, borderRadius: 24, borderWidth: 1, borderColor: C.line, padding: 18, marginTop: 22 },
  switchRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 4, marginBottom: 16 },
  switchBtn: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  switchActive: { backgroundColor: C.lime },
  switchText: { color: C.muted, fontSize: 13, fontWeight: '700' },
  label: { color: C.muted, fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: '#0A0F16', borderWidth: 1, borderColor: C.line, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 13, color: C.text, fontSize: 14 },
  error: { color: '#FF8DA1', fontSize: 12, marginTop: 12, lineHeight: 18 },
  primary: { backgroundColor: C.lime, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 18 },
  primaryText: { color: '#07090D', fontSize: 14, fontWeight: '800' },
  ghost: { borderWidth: 1, borderColor: 'rgba(57,230,210,0.35)', borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginTop: 10 },
  ghostText: { color: C.cyan, fontSize: 13, fontWeight: '700' },
  hint: { color: C.muted, fontSize: 10.5, textAlign: 'center', marginTop: 12 },
  footer: { color: '#5E6B7A', fontSize: 11, textAlign: 'center', marginTop: 22 },
});
