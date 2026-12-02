import AuthShell from '../components/AuthShell.web';
import { palette } from '../theme';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { API } from './constants/api';

const translations = {
  kk: {
    title: 'Студент аккаунтын ашу',
    subtitle: 'Тіркелгеннен кейін тесттер мен нәтижелер бір кабинетте сақталады.',
    name: 'Аты-жөні',
    namePlaceholder: 'Аты-жөніңізді енгізіңіз',
    email: 'Электрондық пошта',
    password: 'Құпиясөз',
    passwordPlaceholder: 'Кемінде 10 таңба',
    confirm: 'Құпиясөзді қайталаңыз',
    confirmPlaceholder: 'Қайта енгізіңіз',
    roleNote: 'Тіркелу арқылы студент рөлі беріледі. Әкімші рөлін жүйе иесі тағайындайды.',
    submit: 'Аккаунт ашу',
    submitting: 'Тіркелуде…',
    account: 'Аккаунтыңыз бар ма?',
    login: 'Жүйеге кіру',
    hero: 'Білімге бастар',
    accent: 'жаңа қадам',
    language: 'Тілді таңдау',
    show: 'Құпиясөзді көрсету',
    hide: 'Құпиясөзді жасыру',
    missing: 'Барлық өрісті толтырыңыз.',
    mismatch: 'Құпиясөздер сәйкес келмейді.',
    short: 'Құпиясөз кемінде 10 таңбадан тұруы керек.',
    exists: 'Бұл email бұрын тіркелген.',
    failure: 'Тіркелу мүмкін болмады.',
    network: 'Сервермен байланыс орнатылмады. Кейінірек қайталап көріңіз.',
    home: 'Басты бетке оралу',
    successTitle: 'Тіркелу сәтті аяқталды',
    successSubtitle: 'Сізді студент кабинетіне бағыттаймыз.',
  },
  ru: {
    title: 'Регистрация студента',
    subtitle: 'После регистрации тесты и результаты сохраняются в одном кабинете.',
    name: 'Имя и фамилия',
    namePlaceholder: 'Введите имя и фамилию',
    email: 'Электронная почта',
    password: 'Пароль',
    passwordPlaceholder: 'Минимум 10 символов',
    confirm: 'Повторите пароль',
    confirmPlaceholder: 'Введите ещё раз',
    roleNote: 'При регистрации выдаётся роль студента. Роль администратора назначает владелец системы.',
    submit: 'Создать аккаунт',
    submitting: 'Создаём…',
    account: 'Уже есть аккаунт?',
    login: 'Войти',
    hero: 'Новый шаг',
    accent: 'к знаниям',
    language: 'Выбрать язык',
    show: 'Показать пароль',
    hide: 'Скрыть пароль',
    missing: 'Заполните все поля.',
    mismatch: 'Пароли не совпадают.',
    short: 'Пароль должен содержать не менее 10 символов.',
    exists: 'Этот email уже зарегистрирован.',
    failure: 'Не удалось зарегистрироваться.',
    network: 'Нет связи с сервером. Попробуйте позже.',
    home: 'На главную',
    successTitle: 'Регистрация завершена',
    successSubtitle: 'Перенаправляем в кабинет студента.',
  },
  en: {
    title: 'Create student account',
    subtitle: 'Your tests and results are saved together in one workspace.',
    name: 'Full name',
    namePlaceholder: 'Enter your full name',
    email: 'Email address',
    password: 'Password',
    passwordPlaceholder: 'At least 10 characters',
    confirm: 'Confirm password',
    confirmPlaceholder: 'Re-enter password',
    roleNote: 'Registration creates a student account. Administrator roles are assigned by the owner.',
    submit: 'Create account',
    submitting: 'Creating…',
    account: 'Already have an account?',
    login: 'Sign in',
    hero: 'A new chapter',
    accent: 'in learning',
    language: 'Select language',
    show: 'Show password',
    hide: 'Hide password',
    missing: 'Fill in all fields.',
    mismatch: 'Passwords do not match.',
    short: 'Password must be at least 10 characters.',
    exists: 'This email is already registered.',
    failure: 'Unable to register.',
    network: 'Unable to connect to the server. Try again later.',
    home: 'Back to home',
    successTitle: 'Registration complete',
    successSubtitle: 'Redirecting you to your student dashboard.',
  },
};

type Language = keyof typeof translations;

export default function Register() {
  const router = useRouter();
  const { login } = useAuth();
  const [language, setLanguage] = useState<Language>('kk');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const submitting = useRef(false);
  const copy = translations[language];

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('lumina_ui_language');
      if (saved === 'kk' || saved === 'ru' || saved === 'en') setLanguage(saved);
    } catch { /* Keep default language. */ }
  }, []);

  function changeLanguage(value: Language) {
    setLanguage(value);
    setError('');
    try { window.localStorage.setItem('lumina_ui_language', value); } catch { /* Ignore storage errors. */ }
  }

  const update = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError('');
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || loading) return;
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirm) {
      setError(copy.missing);
      return;
    }
    if (form.password !== form.confirm) {
      setError(copy.mismatch);
      return;
    }
    if (form.password.length < 10) {
      setError(copy.short);
      return;
    }
    submitting.current = true;
    setLoading(true);
    setError('');
    try {
      const email = form.email.trim().toLowerCase();
      const res = await fetch(`${API}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name.trim(), email, password: form.password, role: 'student', group_name: null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error === 'Email already exists' ? copy.exists : data.error || copy.failure);
        return;
      }
      setSuccess(true);
      const result = await login(email, form.password);
      router.replace(result.success ? '/(student)/dashboard' : '/login');
    } catch {
      setError(copy.network);
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <AuthShell language={language} onLanguageChange={changeLanguage} copy={copy} titleId="register-title" registration>
        <div className="auth-form-inner">
          {success ? (
            <div style={{ background: 'rgba(255,255,255,.78)', border: '1px solid #cfaeef', borderRadius: 16, padding: '36px 28px', textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: palette.successTint, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                <CheckCircle2 size={32} color={palette.success} />
              </div>
              <h1 id="register-title" style={{ fontSize: 'clamp(28px, 3vw, 40px)' }}>{copy.successTitle}</h1>
              <p className="auth-subtitle" style={{ marginBottom: '0 !important', fontSize: 18 }}>{copy.successSubtitle}</p>
            </div>
          ) : (
            <>
              <h1 id="register-title">{copy.title}</h1>
              <p className="auth-subtitle">{copy.subtitle}</p>
              <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
                {error && (
                  <div className="auth-error" role="alert" id="register-error">
                    <AlertCircle size={20} color="#8F1949" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="auth-field-group">
                  <label htmlFor="reg-name">{copy.name}</label>
                  <div className="auth-field">
                    <UserRound size={22} color="#705A89" />
                    <input
                      id="reg-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => update('name', e.target.value)}
                      placeholder={copy.namePlaceholder}
                      required
                      maxLength={120}
                    />
                  </div>
                </div>

                <div className="auth-field-group" style={{ marginTop: 20 }}>
                  <label htmlFor="reg-email">{copy.email}</label>
                  <div className="auth-field">
                    <Mail size={22} color="#705A89" />
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      placeholder="name@example.com"
                      required
                      maxLength={254}
                    />
                  </div>
                </div>

                <div className="auth-field-group" style={{ marginTop: 20 }}>
                  <label htmlFor="reg-password">{copy.password}</label>
                  <div className="auth-field">
                    <LockKeyhole size={22} color="#705A89" />
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
                      placeholder={copy.passwordPlaceholder}
                      required
                      maxLength={128}
                    />
                    <button
                      className="auth-password-toggle"
                      type="button"
                      aria-label={showPassword ? copy.hide : copy.show}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={22} color="#705A89" /> : <Eye size={22} color="#705A89" />}
                    </button>
                  </div>
                </div>

                <div className="auth-field-group" style={{ marginTop: 20 }}>
                  <label htmlFor="reg-confirm">{copy.confirm}</label>
                  <div
                    className="auth-field"
                    style={form.confirm && form.confirm !== form.password ? { borderColor: palette.danger } : undefined}
                  >
                    <LockKeyhole size={22} color="#705A89" />
                    <input
                      id="reg-confirm"
                      name="confirm"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.confirm}
                      onChange={(e) => update('confirm', e.target.value)}
                      placeholder={copy.confirmPlaceholder}
                      required
                      maxLength={128}
                    />
                    <button
                      className="auth-password-toggle"
                      type="button"
                      aria-label={showConfirm ? copy.hide : copy.show}
                      aria-pressed={showConfirm}
                      onClick={() => setShowConfirm(!showConfirm)}
                    >
                      {showConfirm ? <EyeOff size={22} color="#705A89" /> : <Eye size={22} color="#705A89" />}
                    </button>
                  </div>
                </div>

                <p style={{ color: '#786387', fontSize: 13, lineHeight: 1.5, marginTop: 14 }}>{copy.roleNote}</p>

                <button className="auth-submit" type="submit" disabled={loading} style={{ marginTop: 24 }}>
                  {loading ? (
                    <>
                      <span className="auth-spinner"><LoaderCircle size={23} color="#1C1026" /></span>
                      {copy.submitting}
                    </>
                  ) : (
                    <>
                      {copy.submit}
                      <ArrowRight size={25} color="#1C1026" />
                    </>
                  )}
                </button>
              </form>
              <div className="auth-register" style={{ marginTop: 28 }}>
                <span>{copy.account}</span>
                <Link href="/login" asChild><a>{copy.login}</a></Link>
              </div>
            </>
          )}
        </div>
    </AuthShell>
  );
}
