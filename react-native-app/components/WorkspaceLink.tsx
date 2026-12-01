import {Text, TouchableOpacity, View} from 'react-native';
import {ArrowRight, Users} from 'lucide-react-native';
import {useRouter, type Href} from 'expo-router';

export default function WorkspaceLink({staff = false}: {staff?: boolean}) {
  const router = useRouter();
  return <TouchableOpacity accessibilityRole="button" onPress={() => router.push((staff ? '/(admin)/groups' : '/(student)/groups') as Href)}
    style={{borderWidth: 1, borderColor: '#E6DFD7', backgroundColor: '#FFF', borderRadius: 12, padding: 18, marginBottom: 22, flexDirection: 'row', alignItems: 'center', gap: 14}}>
    <View style={{width: 42, height: 42, borderRadius: 11, backgroundColor: '#FBECEF', justifyContent: 'center', alignItems: 'center'}}><Users size={23} color="#940B27"/></View>
    <View style={{flex: 1}}><Text style={{color: '#171C29', fontWeight: '600', fontSize: 16}}>Менің топтарым</Text><Text style={{color: '#737B8B', fontSize: 13, lineHeight: 20, marginTop: 4}}>{staff ? 'Оқушыларды шақырып, топтарға тест тағайындаңыз.' : 'Мұғалімнің коды арқылы топқа қосылыңыз.'}</Text></View><ArrowRight size={21} color="#940B27"/>
  </TouchableOpacity>;
}
