import React from 'react';
import PortalLogo from './PortalLogo.web';

// Compatibility adapter: existing screens share the current portal identity.
export default function BrandMark({inverse=false,compact=false}: {inverse?:boolean;compact?:boolean}) {
  return <div className={`workspace-brand ${inverse?'is-inverse':''} ${compact?'is-compact':''}`}><PortalLogo/>{!compact&&<div className="workspace-brand-tagline">Білім. Бағалау. Даму.</div>}</div>;
}
