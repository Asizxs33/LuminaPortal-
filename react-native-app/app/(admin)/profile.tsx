import { palette } from '../../theme';
import { confirmAction } from '../../lib/confirmAction';
import { notify } from '../../lib/notify';
import { displayFont } from '../../theme';
import React, {useState} from 'react';
import { View, Text, TouchableOpacity, ScrollView, Platform, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'expo-router';
import { LogOut, User, Mail, ShieldCheck, ChevronRight, ArrowLeft, ArrowRight, History } from 'lucide-react-native';

const ink=palette.ink,burgundy=palette.accent;
export default function AdminProfile() {
  const {user,logout}=useAuth();
  const router=useRouter();
  const [leaving,setLeaving]=useState(false);
  const handleLogout=async()=>{
    if(leaving)return;
    setLeaving(true);
    try{if(await confirmAction('Жүйеден шығуды растаңыз')){await logout();router.replace('/login');}}catch{notify.error('Жүйеден шығу мүмкін болмады. Қайта көріңіз.');}finally{setLeaving(false);}
  };
  const initials=(user?.name||'?').trim().split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,2);
  const role=user?.role==='admin'?'Әкімші':'Мұғалім';
  const openHistory=()=>router.push('/(admin)/history' as any);
  const titleStyle={fontFamily:displayFont,fontSize:26,lineHeight:32,fontWeight:'800' as const,color:ink};
  const cardStyle={padding:18,borderWidth:1,borderColor:palette.border,borderRadius:16,backgroundColor:'rgba(255,255,255,0.88)'};
  return <SafeAreaView className="teacher-profile-page teacher-dashboard" style={{flex:1,backgroundColor:palette.canvas}}>
    <ScrollView contentContainerClassName="teacher-profile-content" contentContainerStyle={{padding:18,paddingTop:24,paddingBottom:28}} keyboardShouldPersistTaps="handled">
      <View style={{width:'100%',maxWidth:1400,alignSelf:'center'}}>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap',marginBottom:8}}><Text style={{fontSize:13,color:palette.muted}}>Мұғалім кабинеті  /  <Text style={{color:burgundy,fontWeight:'600'}}>Профиль</Text></Text>{user?.role==='admin'&&<TouchableOpacity accessibilityRole="button" accessibilityLabel="Тарих және резервтік көшірмелер" onPress={openHistory} style={{flexDirection:'row',alignItems:'center',gap:7,minHeight:20}}><Text style={{fontSize:13,color:burgundy,fontWeight:'600'}}>Тарих және резервтік көшірмелер</Text><ArrowRight size={16} color={burgundy}/></TouchableOpacity>}</View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Артқа" onPress={()=>router.push('/(admin)/dashboard')} style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:10,minHeight:28,marginBottom:8}}><ArrowLeft size={22} color="#59376E"/><Text style={{fontSize:14,fontWeight:'600',color:'#59376E'}}>Артқа</Text></TouchableOpacity>
        <Text className="teacher-profile-title" style={{fontFamily:displayFont,fontSize:38,lineHeight:46,fontWeight:'800',letterSpacing:-.8,color:ink}}>Профиль</Text><Text className="teacher-profile-subtitle" style={{fontFamily:displayFont,fontSize:18,lineHeight:26,color:palette.muted,marginTop:4,marginBottom:20}}>Жеке ақпарат пен аккаунтты басқару</Text>
        <View className="teacher-profile-hero" style={{minHeight:220,borderRadius:16,overflow:'hidden',backgroundColor:'#20072F',justifyContent:'center',marginBottom:18}}>
          <Image source={require('../../assets/library-hero.png')} resizeMode="cover" style={{position:'absolute',top:0,right:0,width:'75%',height:'100%',opacity:.35}}/>
          <View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,left:0,right:0,...Platform.select({web:{backgroundImage:'linear-gradient(110deg, #20072F 0%, #3A0A5C 48%, rgba(25,3,35,.68) 100%)'} as any,default:{backgroundColor:'rgba(32,7,47,.82)'}})}}/>
          <View className="teacher-profile-identity" style={{padding:24,flexDirection:'row',alignItems:'center',gap:20}}><View className="teacher-profile-avatar" style={{width:84,height:84,borderRadius:60,backgroundColor:palette.secondary,alignItems:'center',justifyContent:'center'}}><Text style={{fontFamily:displayFont,fontSize:42,fontWeight:'800',color:'#4D007C'}}>{initials}</Text></View><View style={{minWidth:0,flexShrink:1}}><Text className="teacher-profile-name" style={{fontFamily:displayFont,fontSize:32,lineHeight:40,fontWeight:'800',color:'#FFFFFF'}}>{user?.name||'…'}</Text><Text style={{fontSize:16,lineHeight:23,color:palette.border,marginTop:4}}>{user?.email||'…'}</Text><View style={{flexDirection:'row',alignItems:'center',gap:9,alignSelf:'flex-start',borderWidth:1,borderColor:'#C584F5',backgroundColor:'rgba(255,255,255,0.08)',borderRadius:30,paddingHorizontal:16,paddingVertical:8,marginTop:14}}><ShieldCheck size={18} color="#BDFF2D"/><Text style={{fontSize:14,color:'#F9EFFF',fontWeight:'600'}}>{role}</Text></View></View><View className="teacher-profile-divider" style={{display:'none',width:1,height:118,backgroundColor:'rgba(202,148,242,.35)',marginLeft:24}}/></View>
        </View>
        <View className="teacher-profile-cards" style={{gap:16}}>
          <View className="teacher-profile-personal" style={cardStyle}><Text style={titleStyle}>Жеке ақпарат</Text>
            {[{label:'АТЫ-ЖӨНІ',value:user?.name,Icon:User,bg:palette.tint,color:burgundy},{label:'ЭЛЕКТРОНДЫҚ ПОШТА',value:user?.email,Icon:Mail,bg:palette.successTint,color:palette.success}].map(({label,value,Icon,bg,color},i)=><View key={label} style={{flexDirection:'row',alignItems:'center',gap:20,paddingVertical:12,borderTopWidth:i?1:0,borderTopColor:palette.divider,marginTop:i?0:8}}><View style={{width:48,height:48,borderRadius:12,backgroundColor:bg,alignItems:'center',justifyContent:'center'}}><Icon size={25} color={color}/></View><View style={{flex:1,minWidth:0}}><Text style={{fontSize:11,lineHeight:16,fontWeight:'600',color:palette.muted}}>{label}</Text><Text selectable style={{fontSize:16,lineHeight:23,fontWeight:'600',color:palette.ink,marginTop:3}}>{value||'—'}</Text></View></View>)}
          </View>
          <View className="teacher-profile-account" style={cardStyle}><Text style={titleStyle}>Аккаунт</Text><View style={{flexDirection:'row',alignItems:'center',gap:18,paddingVertical:12,marginTop:8}}><View style={{width:48,height:48,borderRadius:12,backgroundColor:palette.tint,alignItems:'center',justifyContent:'center'}}><ShieldCheck size={26} color={burgundy}/></View><Text style={{flex:1,fontSize:16,color:'#59376E',fontWeight:'500'}}>Рөл</Text><View style={{paddingHorizontal:18,paddingVertical:10,borderRadius:20,backgroundColor:palette.secondary}}><Text style={{fontSize:16,fontWeight:'700',color:palette.secondaryInk}}>{role}</Text></View></View>{user?.role==='admin'&&<TouchableOpacity accessibilityRole="button" accessibilityLabel="Тарих және көшірмелер" onPress={openHistory} style={{borderTopWidth:1,borderTopColor:palette.divider,flexDirection:'row',alignItems:'center',gap:18,minHeight:73,paddingVertical:12}}><View style={{width:48,alignItems:'center'}}><History size={26} color={burgundy}/></View><Text style={{flex:1,fontSize:16,lineHeight:23,fontWeight:'600',color:'#59376E'}}>Тарих және көшірмелер</Text><ChevronRight size={21} color={palette.accent}/></TouchableOpacity>}</View>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Жүйеден шығу" disabled={leaving} onPress={handleLogout} style={{backgroundColor:palette.surface,borderWidth:1,borderColor:'#EDCAD7',borderRadius:13,minHeight:56,paddingHorizontal:22,flexDirection:'row',alignItems:'center',gap:22,marginTop:16,opacity:leaving?0.6:1}}>{leaving?<ActivityIndicator color={palette.danger}/>:<LogOut size={25} color={palette.danger}/>}<Text style={{flex:1,fontSize:16,fontWeight:'700',color:palette.danger}}>Жүйеден шығу</Text><ChevronRight size={21} color={palette.danger}/></TouchableOpacity>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
