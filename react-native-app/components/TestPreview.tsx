import { palette } from '../theme';
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, View, Text, TouchableOpacity, Image, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react-native';
import BrandMark from './BrandMark';
import { displayFont } from '../theme';

export default function TestPreview({ visible, onClose, title, questions }: { visible: boolean; onClose: () => void; title: string; questions: any[] }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [code, setCode] = useState<Record<number, string>>({});
  useEffect(() => { if (visible) { setIndex(0); setAnswers({}); setCode({}); } }, [visible]);
  const current = Math.max(0, Math.min(index, questions.length - 1));
  const question = questions[current];
  const burgundy = palette.accent;
  const button = {minHeight:44,paddingHorizontal:23,borderWidth:1,borderRadius:11,flexDirection:'row' as const,alignItems:'center' as const,justifyContent:'center' as const,gap:10};
  return <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
    <SafeAreaView className="test-preview teacher-dashboard" style={{flex:1,backgroundColor:palette.canvas}}>
      <View style={{backgroundColor:palette.surface,borderBottomWidth:1,borderBottomColor:palette.border}}>
        <View className="preview-header" style={{width:'100%',maxWidth:1440,alignSelf:'center',paddingHorizontal:24,paddingVertical:10,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:14,flexWrap:'wrap'}}>
          <BrandMark compact/>
          <View className="preview-mode" style={{flexDirection:'row',alignItems:'center',gap:9,paddingVertical:9,paddingHorizontal:20,borderWidth:1,borderColor:'#D4BEE8',backgroundColor:palette.tint,borderRadius:24}}><Eye size={19} color={burgundy}/><Text style={{color:burgundy,fontSize:13,fontWeight:'700'}}>Алдын ала қарау</Text></View>
          <TouchableOpacity accessibilityRole="button" onPress={onClose} style={{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:10}}><ArrowLeft size={20} color={burgundy}/><Text style={{color:burgundy,fontWeight:'600',fontSize:13}}>Редакторға оралу</Text></TouchableOpacity>
        </View>
      </View>
      <ScrollView contentContainerStyle={{paddingBottom:28}}>
        <View className="preview-content" style={{width:'100%',maxWidth:1200,alignSelf:'center',paddingHorizontal:24,paddingTop:27}}>
          <Text style={{fontSize:14,color:palette.muted,marginBottom:10}}>Тест  /  <Text style={{color:burgundy,fontWeight:'600'}}>Оқушы көрінісі</Text></Text>
          <View className="preview-intro" style={{gap:16,marginBottom:19}}>
            <View style={{flex:1}}><Text className="preview-title" style={{fontFamily:displayFont,fontSize:40,lineHeight:46,fontWeight:'800',color:palette.ink}}>{title}</Text><Text style={{fontSize:14,lineHeight:21,color:palette.muted,marginTop:6}}>Оқушы көрінісі · Нәтиже сақталмайды</Text></View>
            <View className="preview-progress" style={{gap:10}}><Text accessibilityLiveRegion="polite" style={{fontSize:14,color:palette.muted,textAlign:'right'}}>Сұрақ {question?current+1:0} / {questions.length}</Text><View accessibilityRole="progressbar" accessibilityLabel="Сұрақтар бойынша ілгерілеу" accessibilityValue={{min:0,max:questions.length,now:question?current+1:0}} style={{height:9,borderRadius:5,backgroundColor:palette.border,overflow:'hidden'}}><View style={{height:'100%',width:`${questions.length?(current+1)/questions.length*100:0}%`,minWidth:question?5:0,borderRadius:5,backgroundColor:burgundy}}/></View></View>
          </View>
          {question?<View className="preview-question-card" style={{backgroundColor:palette.surface,borderWidth:1,borderColor:palette.border,borderRadius:16,padding:24}}>
            <Text style={{fontSize:12,color:palette.accent,fontWeight:'700',marginBottom:9}}>{current+1}-СҰРАҚ</Text>
            <Text className="preview-question-text" style={{fontFamily:displayFont,fontSize:27,lineHeight:35,fontWeight:'800',color:palette.ink,marginBottom:22}}>{question.text}</Text>
            {!!question.image_url&&<Image source={{uri:question.image_url}} resizeMode="contain" style={{width:'100%',height:200,marginBottom:18}}/>}
            {question.type==='CODE'?<View style={{gap:10}}><Text style={{fontSize:13,color:palette.muted}}>Код · Алдын ала қарау</Text><TextInput accessibilityLabel="Код редакторы — алдын ала қарау" multiline autoCapitalize="none" autoCorrect={false} value={code[current]??question.initial_code??''} onChangeText={value=>setCode(prev=>({...prev,[current]:value}))} placeholder="# Кодты осы жерге жазыңыз" placeholderTextColor={palette.muted} style={{fontFamily:'monospace',minHeight:220,padding:18,borderRadius:12,borderWidth:1,borderColor:palette.fieldBorder,backgroundColor:palette.field,color:palette.ink,fontSize:14,textAlignVertical:'top'}}/></View>:<View accessibilityRole="radiogroup" accessibilityLabel="Жауап нұсқалары" style={{gap:9}}>{question.options?.map((option:any,i:number)=>{
              const checked=answers[current]===i;
              return <TouchableOpacity className="preview-option" key={i} accessibilityRole="radio" accessibilityLabel={`${String.fromCharCode(65+i)}. ${option.text}`} accessibilityState={{checked}} onPress={()=>setAnswers(prev=>({...prev,[current]:i}))} style={{minHeight:49,flexDirection:'row',alignItems:'center',gap:24,paddingVertical:7,paddingHorizontal:17,borderWidth:1,borderColor:checked?burgundy:'#D9C4EF',borderRadius:11,backgroundColor:checked?palette.tint:palette.field}}>
                <View style={{width:19,height:19,borderRadius:10,borderWidth:1.5,borderColor:checked?burgundy:'#B6A4CE',alignItems:'center',justifyContent:'center',backgroundColor:'#FFF'}}>{checked&&<View style={{height:10,width:10,borderRadius:5,backgroundColor:burgundy}}/>}</View>
                <View style={{width:35,height:35,borderRadius:18,backgroundColor:checked?palette.secondary:'#F5EEFF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:16,fontWeight:'600',color:checked?burgundy:palette.ink}}>{String.fromCharCode(65+i)}</Text></View><Text style={{fontSize:16,lineHeight:23,color:palette.ink,flex:1}}>{option.text}</Text>
              </TouchableOpacity>;
            })}</View>}
            <View style={{flexDirection:'row',justifyContent:'space-between',gap:14,marginTop:23,paddingTop:13,borderTopWidth:1,borderTopColor:palette.divider}}>
              <TouchableOpacity accessibilityRole="button" disabled={current===0} onPress={()=>setIndex(current-1)} style={[button,{borderColor:current===0?palette.divider:'#D4BEE8',backgroundColor:current===0?'#F5EEFF':palette.field}]}><ArrowLeft size={20} color={current===0?'#A88BC2':'#59376E'}/><Text style={{fontSize:15,fontWeight:'600',color:current===0?'#A88BC2':'#59376E'}}>Артқа</Text></TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" disabled={current>=questions.length-1} onPress={()=>setIndex(current+1)} style={[button,{borderColor:'#A8ED13',backgroundColor:palette.primary,opacity:current>=questions.length-1 ? .45 : 1}]}><Text style={{fontSize:15,fontWeight:'800',color:palette.primaryInk}}>Келесі</Text><ArrowRight size={20} color={palette.primaryInk}/></TouchableOpacity>
            </View>
          </View>:<View style={{padding:35,backgroundColor:palette.surface,borderWidth:1,borderColor:palette.border,borderRadius:16}}><Text style={{fontSize:16,color:palette.muted,textAlign:'center'}}>Алдымен редакторда сұрақ қосыңыз.</Text></View>}
          <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,marginTop:18}}><Eye size={18} color={palette.muted}/><Text style={{fontSize:12,lineHeight:19,color:palette.muted,flexShrink:1}}>Алдын ала қарау режимі: жауаптар сақталмайды.</Text></View>
        </View>
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}
