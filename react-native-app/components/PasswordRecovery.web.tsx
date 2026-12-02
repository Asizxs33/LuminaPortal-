import AuthShell from './AuthShell.web';
import { palette } from '../theme';
import React, { useEffect, useState } from 'react';
import { Link, useLocalSearchParams } from 'expo-router';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react-native';
import { API } from '../app/constants/api';

const translations = {
  kk: {
    missingToken: 'Қалпына келтіру сілтемесі толық емес. Жаңа сілтемені сұраңыз.',
    requestNew: 'Жаңа сілтеме алу',
    forgotTitle: 'Құпиясөзді ұмыттыңыз ба?',
    forgotSubtitle: 'Аккаунтыңыздың email мекенжайына қалпына келтіру сілтемесін жібереміз.',
    resetTitle: 'Жаңа құпиясөз',
    resetSubtitle: 'Кемінде 10 таңбадан тұратын жаңа құпиясөз таңдаңыз.',
    email: 'Электрондық пошта',
    newPassword: 'Жаңа құпиясөз',
    confirmPassword: 'Құпиясөзді қайталаңыз',
    sendLink: 'Сілтемені жіберу',
    updatePassword: 'Құпиясөзді жаңарту',
    sending: 'Жіберілуде…',
    backLogin: 'Кіру бетіне оралу',
    hero: 'Білімге бастар',
    accent: 'жаңа қадам',
    language: 'Тілді таңдау',
    home: 'Басты бетке оралу',
    invalidEmail: 'Дұрыс email мекенжайын енгізіңіз.',
    invalidPassword: 'Құпиясөздер сәйкес келуі және 10–72 таңбадан тұруы керек.',
    requestFailed: 'Сұрау орындалмады.',
    networkError: 'Байланысты тексеріп, қайта көріңіз.',
    show: 'Құпиясөзді көрсету',
    hide: 'Құпиясөзді жасыру',
  },
  ru: {
    missingToken: 'Ссылка восстановления неполная. Запросите новую ссылку.',
    requestNew: 'Получить новую ссылку',
    forgotTitle: 'Забыли пароль?',
    forgotSubtitle: 'Отправим ссылку для восстановления на ваш email.',
    resetTitle: 'Новый пароль',
    resetSubtitle: 'Выберите новый пароль длиной не менее 10 символов.',
    email: 'Электронная почта',
    newPassword: 'Новый пароль',
    confirmPassword: 'Повторите пароль',
    sendLink: 'Отправить ссылку',
    updatePassword: 'Обновить пароль',
    sending: 'Отправка…',
    backLogin: 'Вернуться ко входу',
    hero: 'Новый шаг',
    accent: 'к знаниям',
    language: 'Выбрать язык',
    home: 'На главную',
    invalidEmail: 'Введите корректный адрес электронной почты.',
    invalidPassword: 'Пароли должны совпадать и содержать 10–72 символа.',
    requestFailed: 'Не удалось выполнить запрос.',
    networkError: 'Проверьте подключение и попробуйте ещё раз.',
    show: 'Показать пароль',
    hide: 'Скрыть пароль',
  },
  en: {
    missingToken: 'The recovery link is incomplete. Request a new link.',
    requestNew: 'Request a new link',
    forgotTitle: 'Forgot password?',
    forgotSubtitle: 'We will send a recovery link to your account email.',
    resetTitle: 'New password',
    resetSubtitle: 'Choose a new password with at least 10 characters.',
    email: 'Email address',
    newPassword: 'New password',
    confirmPassword: 'Confirm password',
    sendLink: 'Send recovery link',
    updatePassword: 'Update password',
    sending: 'Sending…',
    backLogin: 'Back to sign in',
    hero: 'A new chapter',
    accent: 'in learning',
    language: 'Select language',
    home: 'Back to home',
    invalidEmail: 'Enter a valid email address.',
    invalidPassword: 'Passwords must match and be 10–72 characters.',
    requestFailed: 'Request failed.',
    networkError: 'Check your connection and try again.',
    show: 'Show password',
    hide: 'Hide password',
  },
};

type Language = keyof typeof translations;

export default function PasswordRecovery({ reset = false }: { reset?: boolean }) {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [language, setLanguage] = useState<Language>('kk');
  const [value, setValue] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const copy = translations[language];

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('lumina_ui_language');
      if (saved === 'kk' || saved === 'ru' || saved === 'en') setLanguage(saved);
    } catch { /* Keep default language. */ }
  }, []);

  function changeLanguage(next: Language) {
    setLanguage(next);
    setError('');
    try { window.localStorage.setItem('lumina_ui_language', next); } catch { /* Ignore storage errors. */ }
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError('');
    setMessage('');
    if (reset && (value.length < 10 || value.length > 72 || value !== confirmation)) {
      setError(copy.invalidPassword);
      return;
    }
    if (!reset && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      setError(copy.invalidEmail);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${API}/api/auth/${reset ? 'reset-password' : 'forgot-password'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reset ? { token, password: value } : { email: value.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || copy.requestFailed);
      setMessage(data.message);
      setValue('');
      setConfirmation('');
    } catch (err: any) {
      setError(err?.message || copy.networkError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell language={language} onLanguageChange={changeLanguage} copy={copy} titleId="recovery-title">
        <div className="auth-form-inner">
          <h1 id="recovery-title">{reset ? copy.resetTitle : copy.forgotTitle}</h1>
          <p className="auth-subtitle">{reset ? copy.resetSubtitle : copy.forgotSubtitle}</p>

          {reset && !token && <div className="auth-error" role="alert" style={{display:'block'}}><p style={{margin:'0 0 12px'}}>{copy.missingToken}</p><Link href={'/forgot-password' as any} style={{fontWeight:'700',color:palette.accent}}>{copy.requestNew}</Link></div>}
          {!!message && (
            <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: palette.successTint, border: '1px solid #b5e8d2', borderRadius: 12, color: palette.success, fontSize: 15, lineHeight: 1.5, padding: '16px 18px', marginBottom: 24 }}>
              <CheckCircle2 size={20} color={palette.success} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{message}</span>
            </div>
          )}

          {!!error && (
            <div className="auth-error" role="alert">
              <AlertCircle size={20} color="#8F1949" />
              <span>{error}</span>
            </div>
          )}

          {!message && (
            <form onSubmit={submit} noValidate aria-busy={busy}>
              <div className="auth-field-group">
                <label htmlFor="recovery-primary">{reset ? copy.newPassword : copy.email}</label>
                <div className="auth-field">
                  {reset ? <LockKeyhole size={22} color="#705A89" /> : <Mail size={22} color="#705A89" />}
                  <input
                    id="recovery-primary"
                    type={reset ? (showPassword ? 'text' : 'password') : 'email'}
                    inputMode={reset ? undefined : 'email'}
                    autoComplete={reset ? 'new-password' : 'email'}
                    autoCapitalize="none"
                    value={value}
                    onChange={(e) => { setValue(e.target.value); setError(''); }}
                    placeholder={reset ? '••••••••••' : 'example@mail.com'}
                    required
                  />
                  {reset && (
                    <button
                      className="auth-password-toggle"
                      type="button"
                      aria-label={showPassword ? copy.hide : copy.show}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={22} color="#705A89" /> : <Eye size={22} color="#705A89" />}
                    </button>
                  )}
                </div>
              </div>

              {reset && (
                <div className="auth-field-group auth-password-group">
                  <label htmlFor="recovery-confirm">{copy.confirmPassword}</label>
                  <div className="auth-field">
                    <LockKeyhole size={22} color="#705A89" />
                    <input
                      id="recovery-confirm"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmation}
                      onChange={(e) => { setConfirmation(e.target.value); setError(''); }}
                      placeholder="••••••••••"
                      required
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
              )}

              <button className="auth-submit" type="submit" disabled={busy || (reset && !token)}>
                {busy ? (
                  <>
                    <span className="auth-spinner"><LoaderCircle size={23} color="#1C1026" /></span>
                    {copy.sending}
                  </>
                ) : (
                  <>
                    {reset ? copy.updatePassword : copy.sendLink}
                    <ArrowRight size={25} color="#1C1026" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="auth-register" style={{ marginTop: 32 }}>
            <Link href="/login" asChild>
              <a style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <ArrowLeft size={18} color="#8013d2" />
                <span>{copy.backLogin}</span>
              </a>
            </Link>
          </div>
        </div>
    </AuthShell>
  );
}
