import React, {useState} from 'react';
import {Link, type Href} from 'expo-router';
import {ArrowRight, BarChart3, ChevronDown, GraduationCap, ListChecks, UserRound} from 'lucide-react-native';
import {useAuth} from '../context/AuthContext';
import PortalLogo from './PortalLogo.web';
import '../styles/landing.css';

const faqs = [
  {question: 'Платформаны қалай қолдана бастаймын?', answer: 'Тіркеліңіз немесе аккаунтыңызға кіріңіз. Мұғалім берген шақыру кодымен топқа қосылыңыз. Сізге тағайындалған тесттер жеке кабинетте көрсетіледі.'},
  {question: 'Тест туралы ақпаратты қайдан көремін?', answer: 'Тестті ашқанда сұрақтар санын, берілген уақыт пен өту балын көресіз. Бастамас бұрын тест ережелерімен танысыңыз.'},
  {question: 'Нәтижелерімді қайдан табамын?', answer: 'Жеке кабинеттегі «Нәтижелер» бөлімінде тапсырған тесттеріңіз бен жинаған ұпайларыңызды қарай аласыз. Емтихан жауаптары мұғалім ашқаннан кейін қолжетімді болады.'},
  {question: 'Өз тестімді жасай аламын ба?', answer: 'Тест жасау мұғалім кабинетінде қолжетімді. Сұрақтарды өзіңіз қосыңыз немесе Word файлынан жүктеңіз. Дайын тестті тобыңызға тағайындаңыз.'},
];

function Logo({small = false}: {small?: boolean}) {
  return <PortalLogo className={`lp-logo${small ? ' lp-logo-small' : ''}`}/>;
}

export default function LandingPage() {
  const {isAuthenticated, user} = useAuth();
  const [open, setOpen] = useState<number | null>(null);
  const staff = ['admin', 'teacher'].includes(user?.role || '');
  const destination = (isAuthenticated ? (staff ? '/(admin)/dashboard' : '/(student)/dashboard') : '/login') as Href;
  const teacherDestination = (isAuthenticated ? (staff ? '/(admin)/create' : '/(student)/dashboard') : '/login') as Href;
  const resultsDestination = (isAuthenticated ? (staff ? '/(admin)/results' : '/(student)/results') : '/login') as Href;

  return <div className="lumina-landing">
    <a className="lp-skip" href="#main-content">Негізгі мазмұнға өту</a>
    <section className="lp-hero">
      <img className="lp-hero-image" src="/landing/hero-book.webp" alt="" fetchPriority="high"/>
      <header className="lp-nav lp-container">
        <a href="#" className="lp-home" aria-label="LuminaPortal басты беті"><Logo/></a>
        <nav aria-label="Негізгі мәзір"><a href="#features">Мүмкіндіктер</a><a href="#how-it-works">Қалай бастауға болады</a><a href="#questions">Сұрақтар</a></nav>
        <Link href={destination} asChild><a className="lp-button lp-nav-button">Кабинет</a></Link>
      </header>
      <main id="main-content" className="lp-container lp-hero-copy">
        <h1>Білімге бастар<br/><span>айқын бағыт.</span></h1>
        <p>Тест құру, білімді бағалау<br className="lp-desktop-break"/> және нәтижені талдау.</p>
        <Link href={destination} asChild><a className="lp-button lp-hero-button">Кабинетке өту <ArrowRight size={28} color="#160D20" strokeWidth={2}/></a></Link>
      </main>
    </section>
    <div className="lp-body">
      <section id="features" className="lp-container lp-features" aria-label="Платформа мүмкіндіктері">
        <Link href={teacherDestination} asChild><a className="lp-feature lp-feature-create">
          <span className="lp-feature-art lp-art-create" aria-hidden="true"/>
          <div className="lp-feature-heading"><span className="lp-icon lp-icon-lime"><ListChecks size={37} color="#35134F" strokeWidth={2.5}/></span><h2>Тест құру</h2></div>
          <span className="lp-card-arrow" aria-hidden="true"><ArrowRight size={23} color="#FFF"/></span>
        </a></Link>
        <Link href={destination} asChild><a className="lp-feature lp-feature-assess">
          <span className="lp-feature-art lp-art-assess" aria-hidden="true"/>
          <div className="lp-feature-heading"><span className="lp-icon"><GraduationCap size={32} color="#59149A"/></span><h2>Білімді<br/>бағалау</h2></div>
        </a></Link>
        <Link href={resultsDestination} asChild><a className="lp-feature lp-feature-results">
          <span className="lp-feature-art lp-art-results" aria-hidden="true"/>
          <div className="lp-feature-heading"><span className="lp-icon"><BarChart3 size={31} color="#59149A" strokeWidth={3}/></span><h2>Нәтижені<br/>талдау</h2></div>
        </a></Link>
      </section>
      <section id="how-it-works" className="lp-container lp-how">
        <h2>Қалай бастауға болады</h2>
        <ol className="lp-steps">
          <li><span className="lp-step-icon"><UserRound size={34} color="#6516A9"/></span><span>Кабинетке кіріңіз</span><ArrowRight size={29} color="#7520CB"/></li>
          <li><span className="lp-step-icon"><ListChecks size={35} color="#6516A9"/></span><span>Тестті таңдаңыз</span><ArrowRight size={29} color="#7520CB"/></li>
          <li><span className="lp-step-icon"><BarChart3 size={35} color="#6516A9" strokeWidth={2.5}/></span><span>Нәтижеңізді<br/>қараңыз</span></li>
        </ol>
      </section>
      <section id="questions" className="lp-container lp-faq">
        <h2>Жиі қойылатын сұрақтар</h2>
        <div className="lp-faq-list">{faqs.map((faq, index) => <div key={faq.question} className={`lp-faq-item${open === index ? ' is-open' : ''}`}>
          <h3><button type="button" id={`lp-faq-${index}`} aria-expanded={open === index} aria-controls={`lp-answer-${index}`} onClick={() => setOpen(open === index ? null : index)}><span>{faq.question}</span><span className="lp-chevron"><ChevronDown size={24} color="#6D15B9"/></span></button></h3>
          <div id={`lp-answer-${index}`} role="region" aria-labelledby={`lp-faq-${index}`} hidden={open !== index}><p>{faq.answer}</p></div>
        </div>)}</div>
      </section>
    </div>
    <footer className="lp-footer"><div className="lp-container lp-footer-inner"><a href="#" className="lp-home" aria-label="Басты бетке оралу"><Logo small/></a><span className="lp-footer-line"/><span>© 2026 LuminaPortal</span></div></footer>
  </div>;
}
