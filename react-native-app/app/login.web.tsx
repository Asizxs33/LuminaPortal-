import React, {useEffect, useRef, useState} from 'react';
import {Link, useRouter, type Href} from 'expo-router';
import {AlertCircle, ArrowRight, Eye, EyeOff, Globe2, LoaderCircle, LockKeyhole, Mail} from 'lucide-react-native';
import {useAuth} from '../context/AuthContext';
import PortalLogo from '../components/PortalLogo.web';
import '../styles/login.css';

const translations = {
  kk: {title:'Қайта қош келдіңіз', subtitle:'Оқу жолыңызды жалғастырыңыз.', email:'Электрондық пошта', password:'Құпиясөз', forgot:'Құпиясөзді ұмыттыңыз ба?', submit:'Жүйеге кіру', submitting:'Кіруде…', account:'Аккаунтыңыз жоқ па?', register:'Тіркелу', hero:'Білімге бастар', accent:'жаңа қадам', language:'Тілді таңдау', show:'Құпиясөзді көрсету', hide:'Құпиясөзді жасыру', missing:'Email мен құпиясөзді енгізіңіз.', invalid:'Email мекенжайын тексеріңіз.', failure:'Жүйеге кіру мүмкін болмады. Қайта көріңіз.', home:'Басты бетке оралу'},
  ru: {title:'С возвращением', subtitle:'Продолжайте свой путь к знаниям.', email:'Электронная почта', password:'Пароль', forgot:'Забыли пароль?', submit:'Войти', submitting:'Входим…', account:'Нет аккаунта?', register:'Регистрация', hero:'Новый шаг', accent:'к знаниям', language:'Выбрать язык', show:'Показать пароль', hide:'Скрыть пароль', missing:'Введите почту и пароль.', invalid:'Проверьте адрес электронной почты.', failure:'Не удалось войти. Попробуйте ещё раз.', home:'На главную'},
  en: {title:'Welcome back', subtitle:'Continue your learning journey.', email:'Email address', password:'Password', forgot:'Forgot password?', submit:'Sign in', submitting:'Signing in…', account:'Don’t have an account?', register:'Sign up', hero:'A new chapter', accent:'in learning', language:'Select language', show:'Show password', hide:'Hide password', missing:'Enter your email and password.', invalid:'Check your email address.', failure:'Unable to sign in. Please try again.', home:'Back to home'},
};
type Language = keyof typeof translations;

export default function Login() {
  const {login} = useAuth();
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('kk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const copy = translations[language];

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('lumina_ui_language');
      if (saved === 'kk' || saved === 'ru' || saved === 'en') setLanguage(saved);
    } catch { /* The form also works when preference storage is unavailable. */ }
  }, []);

  function changeLanguage(value: Language) {
    setLanguage(value); setError('');
    try {window.localStorage.setItem('lumina_ui_language', value);} catch { /* Keep the current selection in memory. */ }
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    if (!email.trim() || !password) {setError(copy.missing); return;}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {setError(copy.invalid); return;}
    submitting.current = true; setLoading(true); setError('');
    try {
      const result = await login(email, password);
      if (!result.success) {setError(result.error || copy.failure); return;}
      router.replace(['admin', 'teacher'].includes(result.role || '') ? '/(admin)/dashboard' : '/(student)/dashboard');
    } catch {setError(copy.failure);}
    finally {submitting.current = false; setLoading(false);}
  }

  return <main className="lumina-login" lang={language}>
    <aside className="auth-visual" aria-label="LuminaPortal">
      <img className="auth-visual-art" src="/landing/login-book.webp" alt=""/>
      <Link href="/" asChild><a className="auth-brand" aria-label={copy.home}><PortalLogo/></a></Link>
      <h2>{copy.hero}<br/><span>{copy.accent}</span></h2>
    </aside>
    <section className="auth-form-panel" aria-labelledby="login-title">
      <header className="auth-toolbar">
        <Link href="/" asChild><a className="auth-mobile-brand" aria-label={copy.home}><PortalLogo/></a></Link>
        <div className="auth-language"><Globe2 size={21} color="#4D226A"/><select aria-label={copy.language} value={language} onChange={event => changeLanguage(event.target.value as Language)}><option value="kk">ҚАЗ</option><option value="ru">РУС</option><option value="en">ENG</option></select></div>
      </header>
      <div className="auth-form-inner">
        <h1 id="login-title">{copy.title}</h1>
        <p className="auth-subtitle">{copy.subtitle}</p>
        <form onSubmit={handleLogin} noValidate aria-busy={loading}>
          {error && <div className="auth-error" role="alert" id="login-error"><AlertCircle size={20} color="#8F1949"/><span>{error}</span></div>}
          <div className="auth-field-group"><label htmlFor="login-email">{copy.email}</label><div className="auth-field"><Mail size={23} color="#705A89"/><input id="login-email" name="email" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} onChange={event => {setEmail(event.target.value); setError('');}} placeholder="example@mail.com" required maxLength={254} aria-describedby={error ? 'login-error' : undefined}/></div></div>
          <div className="auth-field-group auth-password-group"><label htmlFor="login-password">{copy.password}</label><div className="auth-field"><LockKeyhole size={23} color="#705A89"/><input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={event => {setPassword(event.target.value); setError('');}} placeholder="••••••••" required maxLength={128} aria-describedby={error ? 'login-error' : undefined}/><button className="auth-password-toggle" type="button" aria-label={showPassword ? copy.hide : copy.show} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={23} color="#705A89"/> : <Eye size={23} color="#705A89"/>}</button></div></div>
          <Link href={'/forgot-password' as Href} asChild><a className="auth-forgot">{copy.forgot}</a></Link>
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? <><span className="auth-spinner"><LoaderCircle size={23} color="#1C1026"/></span>{copy.submitting}</> : <>{copy.submit}<ArrowRight size={27} color="#1C1026"/></>}</button>
        </form>
        <div className="auth-register"><span>{copy.account}</span><Link href="/register" asChild><a>{copy.register}</a></Link></div>
      </div>
    </section>
  </main>;
}
