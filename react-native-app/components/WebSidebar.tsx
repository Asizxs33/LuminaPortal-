import { notify } from '../lib/notify';
import { confirmAction } from '../lib/confirmAction';
import React from 'react';
import { Platform, View, Text, TouchableOpacity } from 'react-native';
import { useRouter, usePathname, useSegments } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Users, BarChart3, Plus, Sparkles, User, LogOut, History, LayoutGrid, ChevronRight, House, BookOpen, Info } from 'lucide-react-native';
import BrandMark from './BrandMark';
import PortalLogo from './PortalLogo';

if (Platform.OS !== 'web') {
  // Export nothing on native
  module.exports = { default: () => null };
}

export default function WebSidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const studentView = !['admin','teacher'].includes(user?.role || '') || segments[0] === '(student)';

  // Hide sidebar on login/register/landing pages or if not logged in
  const authRoutes = ['/', '/login', '/register', '/forgot-password', '/reset-password'];
  if (!user || authRoutes.includes(pathname || '/')) {
    return null;
  }

  const isActive = (path: string) => {
    const normalized = path.replace(/\/\([^/]+\)/g, '');
    return pathname === normalized || pathname === path || (normalized === '/results' && /^\/test\/[^/]+\/results?$/.test(pathname || '')) || (normalized === '/create' && /^\/test\/[^/]+\/edit$/.test(pathname || ''));
  };

  const adminNavItems = [
    { label: 'Басты бет', path: '/(admin)/dashboard', icon: LayoutGrid },
    { label: 'Тест жасау', path: '/(admin)/create', icon: Plus },
    { label: 'Менің топтарым', path: '/(admin)/groups', icon: Users },
    { label: 'Сұрақ генераторы', path: '/(admin)/ai', icon: Sparkles },
    { label: 'Студенттер', path: '/(admin)/students', icon: Users },
    { label: 'Нәтижелер', path: '/(admin)/results', icon: BarChart3 },
    { label: 'Профиль', path: '/(admin)/profile', icon: User },
    { label: 'Тарих және көшірмелер', path: '/(admin)/history', icon: History },
  ];

  const studentNavItems = [
    { label: 'Басты бет', path: '/(student)/dashboard', icon: LayoutGrid },
    { label: 'Менің топтарым', path: '/(student)/groups', icon: Users },
    { label: 'Нәтижелер', path: '/(student)/results', icon: BarChart3 },
    { label: 'Профиль', path: '/(student)/profile', icon: User },
  ];

  const navItems = studentView ? studentNavItems : adminNavItems.filter(item=>user.role==='admin'||!['/(admin)/students','/(admin)/history'].includes(item.path));

  const initials = (user.name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const handleLogout = async () => {
    if (!await confirmAction('Жүйеден шығуды растаңыз')) return;
    try {
      await logout();
      if (typeof window !== 'undefined') {
        window.location.replace('/login');
      } else {
        router.replace('/login');
      }
    } catch (e) {
      console.error('Logout failed:', e);
    }
  };

  return (
    <View className="staff-sidebar w-[264px] bg-white border-r border-[#DFC9F6] flex-col flex-1 z-50">
      
      {/* Brand Header */}
      <View className="staff-sidebar-brand p-5 pb-5 border-b border-[#634177]">
        {Platform.OS==='web' ? <PortalLogo/> : <BrandMark compact />}
        <Text className="staff-sidebar-role text-[12px] text-[#707B90] font-bold mt-3 ml-1">
          {studentView ? 'Студент кабинеті' : 'Мұғалім кабинеті'}
        </Text>
      </View>

      {/* Navigation Links */}
      <View className="staff-sidebar-nav flex-1 p-4 pt-6 gap-2 overflow-hidden">

        
        {navItems.map(item => {
          const active = isActive(item.path);
          const IconComponent = item.icon;
          
          return (
            <TouchableOpacity
              key={item.path}
              accessibilityRole="button"
              onPress={() => router.push(item.path as any)}
              className={`staff-nav-item ${active ? 'is-active' : ''} flex-row items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                active 
                  ? 'bg-[#940B27] border border-transparent'
                  : 'bg-transparent border border-transparent hover:bg-[#FCFAF6]'
              }`}
            >
              <IconComponent 
                size={22}
                color={active ? '#FFFFFF' : '#687080'}
                strokeWidth={active ? 2.5 : 2}
              />
              <Text className={`flex-1 text-[16px] ${active ? 'font-bold text-white' : 'font-bold text-[#707B90]'}`}>
                {item.label}
              </Text>
              {active && (
                <ChevronRight size={16} color="white" />
              )}
            </TouchableOpacity>
          );
        })}
        {studentView&&<View style={{borderTopWidth:1,borderTopColor:'#634177',marginTop:15,paddingTop:15,gap:8}}>{[{label:'Оқу материалдары',Icon:BookOpen,message:'Оқу материалдары бөлімі дайындалуда.'},{label:'LuminaPortal туралы',Icon:Info,message:'LuminaPortal — білімді бағалау және оқу нәтижелерін талдау платформасы.'}].map(({label,Icon,message})=><TouchableOpacity className="staff-nav-item" accessibilityRole="button" key={label} onPress={()=>notify.info(message)} style={{flexDirection:'row',alignItems:'center',gap:14,paddingHorizontal:14,paddingVertical:13}}><Icon size={22} color="#D9B4F3"/><Text style={{flex:1,fontSize:14,lineHeight:21,color:'#F9EFFF'}}>{label}</Text></TouchableOpacity>)}</View>}
      </View>

      {/* User Footer Profile */}
      <View className="staff-sidebar-footer p-4 border-t border-[#E7E1DC] bg-white">
        <View className="flex-row items-center gap-3 mb-3 p-2">
          <View className="staff-avatar w-10 h-10 rounded-full bg-[#FBEFF3] items-center justify-center border border-[#E7E1DC]">
            <Text className="text-[#990F2E] font-bold text-[13px]">{initials}</Text>
          </View>
          <View className="flex-[1] overflow-hidden">
            <Text className="font-bold text-[#101827] text-[17px]" numberOfLines={1}>{user.name}</Text>
            <Text className="text-[#707B90] text-[13px] font-medium" numberOfLines={1}>{studentView ? 'Студент' : 'Мұғалім'}</Text>
          </View>
        </View>
        
        <TouchableOpacity
          onPress={handleLogout}
          className="staff-logout flex-row items-center gap-3 px-2 py-3 border-t border-[#E7E1DC]"
        >
          <LogOut size={16} color="#990F2E" />
          <Text className="text-[#990F2E] font-bold text-[13px]">Жүйеден шығу</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
