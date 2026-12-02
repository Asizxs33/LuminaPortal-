import { palette } from '../theme';
import {Text, TouchableOpacity, View} from 'react-native';
import {ArrowRight, Users} from 'lucide-react-native';
import {useRouter, type Href} from 'expo-router';

export default function WorkspaceLink({staff = false}: {staff?: boolean}) {
  const router = useRouter();
  return <TouchableOpacity className="teacher-workspace-link" accessibilityRole="button" onPress={() => router.push((staff ? '/(admin)/groups' : '/(student)/groups') as Href)}
    style={{borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface, borderRadius: 16, padding: 18, marginBottom: 22, flexDirection: 'row', alignItems: 'center', gap: 14}}>
    <View className="workspace-icon" style={{width: 48, height: 48, borderRadius: 14, backgroundColor: palette.tint, justifyContent: 'center', alignItems: 'center'}}><Users size={24} color={palette.accent}/></View>
    <View className="workspace-copy" style={{flex: 1}}><Text className="workspace-title" style={{color: palette.ink, fontWeight: '700', fontSize: 18}}>Менің топтарым</Text><Text className="workspace-description" style={{color: palette.muted, fontSize: 14, lineHeight: 20, marginTop: 4}}>{staff ? 'Оқушыларды шақырып, топтарға тест тағайындаңыз.' : 'Мұғалімнің коды арқылы топқа қосылыңыз.'}</Text></View><ArrowRight size={22} color={palette.accent}/>
  </TouchableOpacity>;
}
