import React, {ReactNode} from 'react';
import {Link} from 'expo-router';
import {Globe2} from 'lucide-react-native';
import PortalLogo from './PortalLogo.web';
import '../styles/login.css';

type Language = 'kk' | 'ru' | 'en';
type Copy = {hero:string;accent:string;home:string;language:string};

/** Shared shell for registration and recovery, matching the established login. */
export default function AuthShell({language,onLanguageChange,copy,titleId,registration=false,children}: {language:Language;onLanguageChange:(value:Language)=>void;copy:Copy;titleId:string;registration?:boolean;children:ReactNode}) {
  return <main className={`lumina-login${registration?' auth-registration':''}`} lang={language}>
    <aside className="auth-visual" aria-label="LuminaPortal">
      <img className="auth-visual-art" src="/landing/login-book.webp" alt=""/>
      <Link href="/" asChild><a className="auth-brand" aria-label={copy.home}><PortalLogo/></a></Link>
      <h2>{copy.hero}<br/><span>{copy.accent}</span></h2>
    </aside>
    <section className="auth-form-panel" aria-labelledby={titleId} style={registration?{paddingTop:'clamp(88px,7vw,120px)',paddingBottom:50}:undefined}>
      <header className="auth-toolbar">
        <Link href="/" asChild><a className="auth-mobile-brand" aria-label={copy.home}><PortalLogo/></a></Link>
        <div className="auth-language"><Globe2 size={21} color="#4D226A"/><select aria-label={copy.language} value={language} onChange={event=>onLanguageChange(event.target.value as Language)}><option value="kk">ҚАЗ</option><option value="ru">РУС</option><option value="en">ENG</option></select></div>
      </header>
      {children}
    </section>
  </main>;
}
