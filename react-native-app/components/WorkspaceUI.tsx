import React, {useState} from 'react';
import {ActivityIndicator, Platform, Text, TextInput, TouchableOpacity, View} from 'react-native';
import {palette} from '../theme';

export function WorkspaceButton({label,onPress,secondary=false,disabled=false}: {label:string;onPress:()=>void;secondary?:boolean;disabled?:boolean}) {
  return <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={onPress} style={{minHeight:46,paddingHorizontal:18,paddingVertical:12,borderRadius:12,borderWidth:1,borderColor:secondary?palette.fieldBorder:palette.primary,backgroundColor:secondary?palette.field:palette.primary,alignItems:'center',justifyContent:'center',opacity:disabled?.55:1}}>
    <Text style={{fontSize:14,fontWeight:secondary?'600':'800',color:secondary?palette.secondaryInk:palette.primaryInk}}>{label}</Text>
  </TouchableOpacity>;
}

export function WorkspaceField({label,value,onChangeText,placeholder,Icon,numeric=false,required=false}: {label:string;value:string;onChangeText:(value:string)=>void;placeholder:string;Icon:any;numeric?:boolean;required?:boolean}) {
  const [focused,setFocused]=useState(false);
  return <View style={{flex:1,minWidth:0}}><Text style={{fontSize:14,fontWeight:'600',color:palette.ink,marginBottom:7}}>{label}{required&&<Text style={{color:palette.danger}}> *</Text>}</Text>
    <View style={{flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderColor:focused?palette.accent:palette.fieldBorder,backgroundColor:palette.field,borderRadius:11,paddingHorizontal:14}}><Icon size={21} color={focused?palette.accent:palette.muted}/><TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={palette.muted} keyboardType={numeric?'numeric':'default'} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={{flex:1,minWidth:0,minHeight:46,fontSize:15,color:palette.ink,paddingVertical:10,...Platform.select({web:{outlineStyle:'none'} as any})}}/></View>
  </View>;
}

export function WorkspaceState({loading=false,title,detail,onRetry}: {loading?:boolean;title:string;detail?:string;onRetry?:()=>void}) {
  return <View className="workspace-state teacher-dashboard" style={{flex:1,backgroundColor:palette.canvas,padding:24,alignItems:'center',justifyContent:'center'}}>
    <View accessibilityLiveRegion="polite" style={{width:'100%',maxWidth:480,padding:28,borderWidth:1,borderColor:palette.border,borderRadius:18,backgroundColor:palette.surface,gap:16,alignItems:'center'}}>
      {loading&&<ActivityIndicator size="large" color={palette.accent} accessibilityLabel={title}/>}
      <Text accessibilityRole={loading?'text':'alert'} style={{fontSize:20,lineHeight:28,fontWeight:'700',color:palette.ink,textAlign:'center'}}>{title}</Text>
      {!!detail&&<Text style={{fontSize:14,lineHeight:22,color:palette.muted,textAlign:'center'}}>{detail}</Text>}
      {!!onRetry&&<WorkspaceButton label="Қайта жүктеу" onPress={onRetry}/>}
    </View>
  </View>;
}
