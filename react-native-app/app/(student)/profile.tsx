import BrandMark from '../../components/BrandMark';
import { palette } from '../../theme';
import { confirmAction } from '../../lib/confirmAction';
import { notify } from '../../lib/notify';
import { displayFont } from '../../theme';
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ImageBackground, Image, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'expo-router';
import { LogOut, User, Mail, GraduationCap, ChevronRight, BookOpen, Coins, Bell } from 'lucide-react-native';
import { API } from '../constants/api';

const ink=palette.ink, burgundy=palette.accent, border=palette.border;
export default function StudentProfile() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const {width}=useWindowDimensions();
  const mobile=width<768;
  const [coins,setCoins]=useState<number|null>(null);
  const [coinError,setCoinError]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    (async()=>{if(!user?.id)return;try{
      const token=await AsyncStorage.getItem('lumina_token');
      const res=await fetch(`${API}/api/users/coins?userId=${user.id}`,{headers:token?{Authorization:`Bearer ${token}`}:{},signal:controller.signal});
      if(!res.ok)throw Error('Balance unavailable');
      const data=await res.json();setCoins(data.coins);setCoinError(false);
    }catch{if(!controller.signal.aborted)setCoinError(true);}})();
    return()=>controller.abort();
  },[user?.id]);
  const handleLogout=async()=>{if(await confirmAction('Жүйеден шығуды растаңыз')){await logout();router.replace('/login');}};
  const initial=user?.name?.trim().split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,2)||'?';
  const sectionTitle={fontFamily:displayFont,fontSize:mobile?25:28,fontWeight:'800' as const,color:ink,marginTop:20,marginBottom:10};
  const iconBox={width:42,height:42,borderRadius:11,backgroundColor:palette.tint,alignItems:'center' as const,justifyContent:'center' as const};
  const card={backgroundColor:'rgba(255,255,255,0.88)',borderWidth:1,borderColor:border,borderRadius:16,paddingHorizontal:16};
  return <SafeAreaView className="teacher-dashboard" edges={['top','left','right']} style={{flex:1,backgroundColor:palette.canvas}}>
    {mobile&&<View style={{height:64,paddingHorizontal:18,borderBottomWidth:1,borderBottomColor:palette.border,backgroundColor:palette.field,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <BrandMark compact/>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Хабарламалар" onPress={()=>notify.info('Жаңа хабарламалар жоқ.')} style={{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'}}><Bell size={27} color={ink}/></TouchableOpacity>
    </View>}
    <ScrollView contentContainerStyle={{paddingHorizontal:mobile?18:32,paddingTop:mobile?16:28,paddingBottom:24}}>
      <View style={{width:'100%',maxWidth:760,alignSelf:'center'}}>
        <Text style={{fontFamily:displayFont,fontSize:mobile?38:44,lineHeight:mobile?46:54,fontWeight:'800',letterSpacing:-.8,color:ink}}>Профиль</Text>
        <Text style={{fontFamily:displayFont,fontSize:mobile?19:22,lineHeight:27,color:palette.muted,marginBottom:16}}>Жеке кабинетті басқару</Text>
        <View style={{borderRadius:16,overflow:'hidden',backgroundColor:'#20072F',borderWidth:1,borderColor:'#533166'}}>
          <ImageBackground source={require('../../assets/library-hero.png')} imageStyle={{width:'100%',height:'100%',opacity:0.3}} resizeMode="cover" style={{width:'100%'}}>
            <View style={{paddingHorizontal:24,paddingTop:22,...Platform.select({web:{backgroundImage:'linear-gradient(110deg, #20072F 0%, #3A0A5C 48%, rgba(25,3,35,.68) 100%)'} as any,default:{backgroundColor:'rgba(32,7,47,.82)'}})}}>
              <View style={{width:76,height:76,borderRadius:38,backgroundColor:palette.secondary,alignItems:'center',justifyContent:'center',marginBottom:8}}><Text style={{fontFamily:displayFont,fontSize:38,fontWeight:'800',color:'#4D007C'}}>{initial}</Text></View>
              <Text style={{fontFamily:displayFont,fontSize:28,lineHeight:34,fontWeight:'800',color:'#FFFFFF'}}>{user?.name||'…'}</Text>
              <Text style={{color:palette.border,fontSize:16,lineHeight:23,marginTop:2}}>{user?.email||'…'}</Text>
              <View style={{flexDirection:'row',alignItems:'center',gap:8,backgroundColor:'rgba(255,255,255,0.1)',borderWidth:1,borderColor:'#C584F5',paddingHorizontal:16,paddingVertical:6,borderRadius:30,alignSelf:'flex-start',marginTop:10}}><GraduationCap size={19} color="#BDFF2D"/><Text style={{fontSize:15,fontWeight:'700',color:'#F9EFFF'}}>Студент</Text></View>
              <View style={{height:1,backgroundColor:'rgba(202,148,242,.35)',marginTop:20}}/>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Баланс туралы" onPress={()=>notify.info(coinError?'Балансты жүктеу мүмкін болмады. Бетті қайта ашып көріңіз.':'Бұл — оқу тапсырмаларына арналған ішкі ұпайлар.')} style={{minHeight:58,flexDirection:'row',alignItems:'center',gap:14}}>
                <Coins size={27} color="#BDFF2D"/><Text style={{fontSize:17,fontWeight:'600',color:'#F9EFFF',flex:1}}>Баланс</Text><Text style={{fontSize:23,color:'#BDFF2D',fontWeight:'800'}}>{coins===null?'—':coins} ₿</Text><ChevronRight size={22} color={palette.border}/>
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </View>
        <Text style={sectionTitle}>Жеке ақпарат</Text>
        <View style={card}>
          {[{label:'АТЫ-ЖӨНІ',value:user?.name,Icon:User},{label:'ЭЛЕКТРОНДЫҚ ПОШТА',value:user?.email,Icon:Mail}].map(({label,value,Icon},i)=><View key={label} style={{flexDirection:'row',alignItems:'center',gap:18,paddingVertical:15,borderTopWidth:i?1:0,borderTopColor:palette.divider}}><View style={iconBox}><Icon size={24} color={burgundy}/></View><View style={{flex:1}}><Text style={{fontSize:11,lineHeight:16,color:palette.muted,fontWeight:'600'}}>{label}</Text><Text selectable style={{fontSize:16,lineHeight:23,color:palette.ink,fontWeight:'600',marginTop:2}}>{value||'—'}</Text></View></View>)}
        </View>
        <Text style={sectionTitle}>Қызметтер</Text>
        <View style={card}>
          {[{label:'Оқу материалдары',Icon:BookOpen,gold:false,action:()=>notify.info('Оқу материалдары бөлімі дайындалуда.')},{label:'LuminaPortal туралы',Icon:GraduationCap,gold:true,action:()=>notify.info('LuminaPortal — білімді бағалау және оқу нәтижелерін талдау платформасы. Нұсқа: 1.0.0.')}].map(({label,Icon,gold,action},i)=><TouchableOpacity accessibilityRole="button" key={label} onPress={action} style={{flexDirection:'row',alignItems:'center',gap:18,paddingVertical:12,borderTopWidth:i?1:0,borderTopColor:palette.divider,minHeight:70}}><View style={{...iconBox,backgroundColor:gold?palette.warningTint:palette.tint}}><Icon size={24} color={gold?palette.warning:burgundy}/></View><Text style={{flex:1,fontSize:17,fontWeight:'600',color:palette.ink}}>{label}</Text><ChevronRight size={22} color={palette.muted}/></TouchableOpacity>)}
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Жүйеден шығу" onPress={handleLogout} style={{minHeight:50,marginTop:14,borderRadius:12,borderWidth:1,borderColor:'#EDCAD7',backgroundColor:palette.surface,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:14}}><LogOut size={23} color={palette.danger}/><Text style={{fontSize:17,fontWeight:'700',color:palette.danger}}>Жүйеден шығу</Text></TouchableOpacity>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
