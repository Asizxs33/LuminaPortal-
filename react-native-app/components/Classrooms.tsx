import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, useWindowDimensions, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Redirect, useLocalSearchParams, useRouter} from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import {ArrowLeft, BookOpen, ChevronRight, KeyRound, Users, X} from 'lucide-react-native';
import {useAuth} from '../context/AuthContext';
import {API} from '../app/constants/api';
import {displayFont} from '../theme';
import {notify} from '../lib/notify';
import {confirmAction} from '../lib/confirmAction';

const wine = '#940B27', ink = '#171C29', muted = '#737B8B', border = '#E6DFD7';
type Group = {id: string; name: string; teacher_name: string; invite_code?: string; member_count: number; test_count: number};
type Test = {id: string; title: string; subject: string; language: string; is_published: boolean; completed_count?: number};
type Detail = {id: string; name: string; invite_code?: string; members: {id: number; name: string; email: string}[]; tests: Test[]};

async function request(path: string, body?: object, signal?: AbortSignal) {
  const token = await AsyncStorage.getItem('lumina_token');
  const response = await fetch(`${API}/api/${path}`, {
    method: body ? 'POST' : 'GET', signal,
    headers: {Authorization: `Bearer ${token}`, ...(body ? {'Content-Type': 'application/json'} : {})},
    ...(body ? {body: JSON.stringify(body)} : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Сұрау орындалмады. Қайта көріңіз.');
  return data;
}

function Action({label, onPress, secondary = false, disabled = false}: {label: string; onPress: () => void; secondary?: boolean; disabled?: boolean}) {
  return <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={{minHeight: 44, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 9, borderWidth: 1, borderColor: secondary ? border : wine, backgroundColor: secondary ? '#FFF' : wine, opacity: disabled ? .5 : 1, alignItems: 'center', justifyContent: 'center'}}>
    <Text style={{fontSize: 14, fontWeight: '600', color: secondary ? wine : '#FFF'}}>{label}</Text>
  </TouchableOpacity>;
}

export default function Classrooms() {
  const {user, isAuthenticated, isLoading} = useAuth();
  const staff = ['teacher', 'admin'].includes(user?.role || '');
  const mobile = useWindowDimensions().width < 760;
  const router = useRouter();
  const {group: groupId} = useLocalSearchParams<{group?: string}>();
  const [groups, setGroups] = useState<Group[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'tests' | 'members'>('tests');

  const load = useCallback(async (signal?: AbortSignal) => {
    const [nextGroups, nextTests, nextDetail] = await Promise.all([
      request('groups', undefined, signal),
      staff ? request('tests?all=true', undefined, signal) : Promise.resolve([]),
      groupId ? request(`groups?id=${encodeURIComponent(groupId)}`, undefined, signal) : Promise.resolve(null),
    ]);
    if (signal?.aborted) return;
    setGroups(nextGroups); setTests(nextTests); setDetail(nextDetail); setError('');
  }, [staff, groupId]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    setLoading(true); setDetail(null); setAssigning(false); setSearch('');
    load(controller.signal).catch(e => {if (!controller.signal.aborted) setError(e.message);})
      .finally(() => {if (!controller.signal.aborted) setLoading(false);});
    return () => controller.abort();
  }, [isAuthenticated, load]);

  async function mutate(action: string, extra: object = {}, target = groupId) {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const result = await request(`groups${target ? `?id=${encodeURIComponent(target)}` : ''}`, {action, ...extra});
      if (action === 'archive') router.setParams({group: ''});
      else await load();
      if (action === 'create') {setCreating(false); setName(''); router.setParams({group: result.id});}
      if (action === 'join') {setCode(''); notify.success('Топқа қосылдыңыз. Тағайындалған тесттер жеке кабинетте көрсетіледі.');}
      if (action === 'assign') notify.success('Тест топқа тағайындалды.');
    } catch (e: any) {setError(e.message);}
    finally {setBusy(false);}
  }

  if (isLoading) return <ActivityIndicator color={wine} style={{margin: 40}}/>;
  if (!isAuthenticated) return <Redirect href="/login"/>;
  const selected = groups.find(g => g.id === groupId);
  const assignedIds = new Set(detail?.tests.map(t => t.id));
  const available = tests.filter(t => !assignedIds.has(t.id) && `${t.title} ${t.subject} ${t.language}`.toLowerCase().includes(search.toLowerCase()));
  const field = {backgroundColor: '#FFF', borderWidth: 1, borderColor: border, borderRadius: 9, paddingHorizontal: 14, minHeight: 46, color: ink, fontSize: 15};
  const panel = {backgroundColor: '#FFF', borderWidth: 1, borderColor: border, borderRadius: 14, padding: mobile ? 18 : 26};
  const heading = {fontFamily: displayFont, fontWeight: '700' as const, color: ink, fontSize: mobile ? 25 : 30};

  return <SafeAreaView style={{flex: 1, backgroundColor: '#FCFAF7'}}>
    <ScrollView contentContainerStyle={{padding: mobile ? 18 : 36, paddingBottom: 40, width: '100%', maxWidth: 1320, alignSelf: 'center'}} keyboardShouldPersistTaps="handled">
      {!!groupId && <TouchableOpacity accessibilityRole="button" onPress={() => router.setParams({group: ''})} style={{flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44, marginBottom: 12}}><ArrowLeft size={19} color={wine}/><Text style={{color: wine}}>Барлық топтар</Text></TouchableOpacity>}
      <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 25, flexWrap: 'wrap'}}>
        <View style={{flex: 1, minWidth: 200}}><Text style={{color: muted, fontSize: 13, marginBottom: 7}}>{staff ? `${user?.name} · Мұғалім кабинеті` : 'Жеке оқу кеңістігі'}</Text><Text accessibilityRole="header" style={{...heading, fontSize: mobile ? 32 : 44}}>{groupId ? (detail?.name || selected?.name || 'Топ') : 'Менің топтарым'}</Text><Text style={{color: muted, fontSize: 15, lineHeight: 23, marginTop: 9}}>{groupId ? (staff ? 'Оқушылар мен осы топқа берілген тесттер.' : `Мұғалім: ${selected?.teacher_name || ''}`) : (staff ? 'Топ құрып, шақыру кодын оқушыларға жіберіңіз.' : 'Мұғалім берген код арқылы тобыңызға қосылыңыз.')}</Text></View>
        {staff && !groupId && <Action label="+ Топ құру" onPress={() => setCreating(!creating)}/>}
      </View>
      {!!error && <View accessibilityRole="alert" style={{padding: 16, borderRadius: 10, backgroundColor: '#FBECEF', marginBottom: 18, gap: 10}}><Text style={{color: wine, lineHeight: 22}}>{error}</Text><Action label="Қайта жүктеу" secondary onPress={() => {setLoading(true); load().catch(e => setError(e.message)).finally(() => setLoading(false));}}/></View>}

      {!groupId && (creating || !staff) && <View style={{...panel, marginBottom: 24}}>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14}}><KeyRound size={22} color={wine}/><Text style={{fontSize: 18, fontWeight: '600', color: ink}}>{staff ? 'Жаңа топ' : 'Топқа қосылу'}</Text></View>
        <View style={{flexDirection: mobile ? 'column' : 'row', gap: 12}}>
          <TextInput style={{...field, flex: mobile ? undefined : 1}} value={staff ? name : code} onChangeText={staff ? setName : setCode} maxLength={staff ? 100 : 20} autoCapitalize={staff ? 'sentences' : 'characters'} autoCorrect={false} placeholder={staff ? 'Мысалы, 10 «А» · Информатика' : '12 таңбалы шақыру коды'} accessibilityLabel={staff ? 'Топ атауы' : 'Шақыру коды'} onSubmitEditing={() => {if (staff ? name.trim() : code.trim()) void mutate(staff ? 'create' : 'join', staff ? {name} : {code}, '');}}/>
          <Action label={busy ? 'Сақталуда…' : staff ? 'Топ құру' : 'Қосылу'} disabled={busy || !(staff ? name.trim() : code.trim())} onPress={() => mutate(staff ? 'create' : 'join', staff ? {name} : {code}, '')}/>
        </View>
      </View>}
      {loading ? <ActivityIndicator color={wine} style={{margin: 45}}/> : !groupId ? <>
        <View style={{flexDirection: 'row', gap: 14, flexWrap: 'wrap'}}>
          {groups.map(g => <TouchableOpacity key={g.id} accessibilityRole="button" accessibilityLabel={`${g.name} тобын ашу`} onPress={() => {setTab('tests'); router.setParams({group: g.id});}} style={{...panel, flexGrow: 1, flexBasis: mobile ? '100%' : '45%', maxWidth: mobile ? undefined : '50%', borderTopWidth: 3, borderTopColor: wine}}>
            <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22}}><View style={{width: 44, height: 44, borderRadius: 12, backgroundColor: '#FBECEF', alignItems: 'center', justifyContent: 'center'}}><Users size={24} color={wine}/></View><ChevronRight size={20} color={muted}/></View>
            <Text style={heading}>{g.name}</Text><Text style={{color: muted, marginTop: 6}}>{g.teacher_name}</Text>
            <View style={{flexDirection: 'row', gap: 22, borderTopWidth: 1, borderTopColor: border, paddingTop: 18, marginTop: 22}}><Text style={{color: muted}}>{g.member_count} оқушы</Text><Text style={{color: muted}}>{g.test_count} тест</Text></View>
          </TouchableOpacity>)}
        </View>
        {!groups.length && <View style={{...panel, alignItems: 'center', paddingVertical: 44}}><Users size={36} color={wine}/><Text style={{...heading, marginTop: 18}}>Әзірге топ жоқ</Text><Text style={{color: muted, textAlign: 'center', marginTop: 10, lineHeight: 23, maxWidth: 380}}>{staff ? 'Бірінші топты құрыңыз. Әр топтың өз оқушылары мен тапсырмалары болады.' : 'Мұғалімнен шақыру кодын алып, жоғарыдағы өріске енгізіңіз.'}</Text></View>}
      </> : detail && <>
        {staff && detail.invite_code && <View style={{...panel, backgroundColor: '#F8F1E8', flexDirection: mobile ? 'column' : 'row', alignItems: mobile ? 'stretch' : 'center', gap: 18, marginBottom: 22}}>
          <View style={{flex: 1}}><Text style={{color: muted, fontSize: 13, marginBottom: 9}}>Оқушыларға арналған шақыру коды</Text><Text selectable style={{fontSize: mobile ? 24 : 30, letterSpacing: 2, fontWeight: '700', color: wine}}>{detail.invite_code.slice(0, 4)} {detail.invite_code.slice(4, 8)} {detail.invite_code.slice(8)}</Text></View>
          <Action secondary label="Кодты көшіру" onPress={async () => {try {await Clipboard.setStringAsync(detail.invite_code!); notify.success('Код көшірілді.');} catch {notify.error('Кодты қолмен көшіріңіз.');}}}/>
          <TouchableOpacity disabled={busy} accessibilityRole="button" onPress={async () => {if (await confirmAction('Жаңа код жасалсын ба? Ескі кодпен қосылу тоқтайды. Топтағы оқушылар сақталады.')) void mutate('rotate-code');}} style={{minHeight: 44, justifyContent: 'center'}}><Text style={{color: muted, textAlign: 'center'}}>Кодты жаңарту</Text></TouchableOpacity>
        </View>}
        <View style={panel}>
          <View style={{flexDirection: 'row', gap: 22, borderBottomWidth: 1, borderBottomColor: border, marginBottom: 20}}>
            {(['tests', ...(staff ? ['members'] : [])] as ('tests' | 'members')[]).map(key => <TouchableOpacity key={key} accessibilityRole="tab" accessibilityState={{selected: tab === key}} onPress={() => setTab(key)} style={{paddingBottom: 14, borderBottomWidth: 2, borderBottomColor: tab === key ? wine : 'transparent'}}><Text style={{fontSize: 16, fontWeight: '600', color: tab === key ? wine : muted}}>{key === 'tests' ? `Тесттер (${detail.tests.length})` : `Оқушылар (${detail.members.length})`}</Text></TouchableOpacity>)}
          </View>
          {tab === 'tests' && <>
            {staff && <View style={{marginBottom: 18, gap: 14}}><Action secondary label={assigning ? 'Таңдауды жабу' : '+ Тест тағайындау'} onPress={() => setAssigning(!assigning)}/>
              {assigning && <View style={{backgroundColor: '#FCFAF7', borderRadius: 10, padding: 14, gap: 12}}><TextInput style={field} value={search} onChangeText={setSearch} placeholder="Тестті іздеу" accessibilityLabel="Тағайындалатын тестті іздеу"/>
                <ScrollView style={{maxHeight: 310}} nestedScrollEnabled>{available.map(t => <View key={t.id} style={{flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: border}}><View style={{flex: 1}}><Text style={{color: ink, fontWeight: '600'}}>{t.title}</Text><Text style={{color: muted, fontSize: 12, marginTop: 4}}>{t.subject} · {t.language.toUpperCase()}{!t.is_published ? ' · Жоба' : ''}</Text></View><Action label="Тағайындау" disabled={busy} onPress={() => mutate('assign', {test_id: t.id})}/></View>)}</ScrollView>
                {!available.length && <Text style={{color: muted, lineHeight: 22}}>Қолжетімді тест жоқ. Алдымен тест жасаңыз немесе іздеуді өзгертіңіз.</Text>}
              </View>}
            </View>}
            {detail.tests.map(t => <View key={t.id} style={{paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: border, gap: 12}}>
              <View style={{flexDirection: 'row', alignItems: 'center', gap: 14}}><BookOpen size={24} color={wine}/><View style={{flex: 1}}><Text style={{fontFamily: displayFont, fontSize: 23, color: ink, fontWeight: '700'}}>{t.title}</Text><Text style={{color: muted, fontSize: 13, marginTop: 5}}>{t.subject} · {t.language.toUpperCase()}{!t.is_published ? ' · Жарияланбаған' : ''}</Text></View></View>
              <View style={{flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap'}}>{staff && <Text style={{color: muted, flex: 1}}>{t.completed_count || 0} / {detail.members.length} оқушы тапсырды</Text>}<Action secondary label={staff ? 'Нәтижелер' : 'Тестті ашу'} onPress={() => router.push(`/test/${t.id}/${staff ? 'results' : 'start'}` as any)}/>{staff && <TouchableOpacity disabled={busy} accessibilityRole="button" onPress={async () => {if (await confirmAction('Тестті осы топтан алып тастау керек пе? Бұрынғы нәтижелер сақталады.')) void mutate('unassign', {test_id: t.id});}} style={{minHeight: 44, justifyContent: 'center', paddingHorizontal: 8}}><Text style={{color: wine}}>Топтан алу</Text></TouchableOpacity>}</View>
            </View>)}
            {!detail.tests.length && <View style={{paddingVertical: 30, alignItems: 'center', gap: 12}}><BookOpen size={32} color={muted}/><Text style={{color: muted, textAlign: 'center', lineHeight: 23}}>{staff ? 'Бұл топқа тест тағайындалмаған.' : 'Мұғалім тест тағайындаған кезде, ол осында пайда болады.'}</Text></View>}
          </>}
          {tab === 'members' && detail.members.map(member => <View key={member.id} style={{flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: border}}>
            <View style={{width: 42, height: 42, borderRadius: 22, backgroundColor: '#FBECEF', alignItems: 'center', justifyContent: 'center'}}><Text style={{color: wine, fontWeight: '600'}}>{member.name.slice(0, 1).toUpperCase()}</Text></View><View style={{flex: 1, minWidth: 0}}><Text style={{color: ink, fontWeight: '600', fontSize: 15}}>{member.name}</Text><Text numberOfLines={1} style={{color: muted, marginTop: 4, fontSize: 12}}>{member.email}</Text></View>
            <TouchableOpacity disabled={busy} accessibilityRole="button" accessibilityLabel={`${member.name} оқушысын топтан шығару`} onPress={async () => {if (await confirmAction(`${member.name} оқушысын осы топтан шығару керек пе? Аккаунт пен тапсырған нәтижелері сақталады.`)) void mutate('remove-member', {student_id: member.id});}} style={{minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center'}}><X size={20} color={wine}/></TouchableOpacity>
          </View>)}
          {tab === 'members' && !detail.members.length && <Text style={{color: muted, paddingVertical: 25, lineHeight: 23}}>Оқушылар әлі қосылмаған. Жоғарыдағы шақыру кодын жіберіңіз.</Text>}
        </View>
        {staff && <TouchableOpacity disabled={busy} accessibilityRole="button" onPress={async () => {if (await confirmAction('Топты мұрағатқа жіберу керек пе? Оқушылар осы топ арқылы тесттерге кіре алмайды. Тапсырылған нәтижелер сақталады.')) void mutate('archive');}} style={{minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 20}}><Text style={{color: muted}}>Топты мұрағаттау</Text></TouchableOpacity>}
      </>}
    </ScrollView>
  </SafeAreaView>;
}
