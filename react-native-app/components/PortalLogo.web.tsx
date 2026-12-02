import React from 'react';
import '../styles/portal-brand.css';

export default function PortalLogo({className = ''}: {className?: string}) {
  return <span className={`portal-brand ${className}`}><span className="portal-mark" aria-hidden="true"><i/><i/></span><span>LuminaPortal</span></span>;
}
