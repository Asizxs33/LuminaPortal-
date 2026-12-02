import { palette } from '../theme';
import React, { useState } from 'react';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AlertCircle, ArrowRight, CheckCircle2, LockKeyhole, Mail, UserRound } from 'lucide-react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import AuthScaffold from '../components/AuthScaffold';
import { API } from './constants/api';

export default function Register() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const update = (key: keyof typeof form, value: string) => { setForm((current) => ({ ...current, [key]: value })); if (error) setError(''); };

  const handleSubmit = async () => {
    if (loading) return;
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirm) return setError('Барлық өрісті толтырыңыз.');
    if (form.password !== form.confirm) return setError('Құпиясөздер сәйкес келмейді.');
    if (form.password.length < 10) return setError('Құпиясөз кемінде 10 таңбадан тұруы керек.');
    setLoading(true);
    try {
      const email = form.email.trim().toLowerCase();
      const res = await fetch(`${API}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.name.trim(), email, password: form.password, role: 'student', group_name: null }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error === 'Email already exists' ? 'Бұл email бұрын тіркелген.' : data.error || 'Тіркелу мүмкін болмады.'); return; }
      setSuccess(true);
      const result = await login(email, form.password);
      router.replace(result.success ? '/(student)/dashboard' : '/login');
    } catch {
      setError('Сервермен байланыс орнатылмады. Кейінірек қайталап көріңіз.');
    } finally { setLoading(false); }
  };

  if (success) return <AuthScaffold title="Аккаунт дайын" subtitle="Жеке кабинетіңіз ашылып жатыр."><View style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: '#CFAEFF', borderRadius: 16, padding: 28, alignItems: 'center' }}><View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: palette.successTint, alignItems: 'center', justifyContent: 'center' }}><CheckCircle2 size={32} color={palette.success} /></View><Text style={{ color: '#190B24', fontSize: 20, fontWeight: '700', marginTop: 18 }}>Тіркелу сәтті аяқталды</Text><Text style={{ color: '#786387', textAlign: 'center', marginTop: 8 }}>Сізді студент кабинетіне бағыттаймыз.</Text></View></AuthScaffold>;

  const fields = [
    { key: 'name' as const, label: 'Аты-жөні', placeholder: 'Аты-жөніңізді енгізіңіз', icon: UserRound, secure: false },
    { key: 'email' as const, label: 'Электрондық пошта', placeholder: 'name@example.com', icon: Mail, secure: false },
    { key: 'password' as const, label: 'Құпиясөз', placeholder: 'Кемінде 10 таңба', icon: LockKeyhole, secure: true },
    { key: 'confirm' as const, label: 'Құпиясөзді қайталаңыз', placeholder: 'Қайта енгізіңіз', icon: LockKeyhole, secure: true },
  ];

  return (
    <AuthScaffold title="Студент аккаунтын ашу" subtitle="Тіркелгеннен кейін тесттер мен нәтижелер бір кабинетте сақталады.">
      {error ? <View accessibilityRole="alert" style={{ backgroundColor: palette.dangerTint, borderWidth: 1, borderColor: '#EDB4CB', padding: 14, borderRadius: 12, flexDirection: 'row', gap: 10, marginBottom: 20 }}><AlertCircle size={19} color="#8F1949" /><Text style={{ color: '#8F1949', flex: 1, fontWeight: '700' }}>{error}</Text></View> : null}
      <View style={{ gap: 16 }}>
        {fields.map(({ key, label, placeholder, icon: Icon, secure }) => <View key={key}><Text style={{ color: '#190B24', fontWeight: '600', marginBottom: 8 }}>{label}</Text><View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1, borderColor: key === 'confirm' && form.confirm && form.confirm !== form.password ? palette.danger : '#CFAEEF', borderRadius: 13, paddingHorizontal: 15 }}><Icon size={19} color="#705A89" /><TextInput accessibilityLabel={label} value={form[key]} onChangeText={(value) => update(key, value)} placeholder={placeholder} placeholderTextColor="#786387" secureTextEntry={secure} autoCapitalize={key === 'email' ? 'none' : 'sentences'} keyboardType={key === 'email' ? 'email-address' : 'default'} autoComplete={key === 'email' ? 'email' : key === 'name' ? 'name' : key === 'password' ? 'new-password' : 'off'} onSubmitEditing={key === 'confirm' ? handleSubmit : undefined} style={{ flex: 1, minHeight: 50, paddingHorizontal: 12, color: '#21102E', fontSize: 16, outlineStyle: 'none' } as any} /></View></View>)}
        <Text style={{ color: '#786387', fontSize: 12, lineHeight: 18 }}>Тіркелу арқылы студент рөлі беріледі. Әкімші рөлін жүйе иесі тағайындайды.</Text>
        <TouchableOpacity onPress={handleSubmit} disabled={loading} style={{ minHeight: 54, borderRadius: 13, backgroundColor: loading ? '#D4FA78' : '#BDFF2D', borderWidth: 1, borderColor: '#BBF43C', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 2 }}>{loading ? <ActivityIndicator color="#190B24" /> : <><Text style={{ color: '#190B24', fontWeight: '700', fontSize: 16 }}>Аккаунт ашу</Text><ArrowRight size={19} color="#190B24" /></>}</TouchableOpacity>
        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}><Text style={{ color: '#786387', fontSize: 15 }}>Аккаунтыңыз бар ма? </Text><Link href="/login" style={{ color: '#8013D2', fontWeight: '700', fontSize: 15 }}>Жүйеге кіру</Link></View>
      </View>
    </AuthScaffold>
  );
}
