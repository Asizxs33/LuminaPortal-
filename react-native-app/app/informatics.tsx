import { Redirect } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

// The old catalogue was retired; keep bookmarked links useful.
export default function RetiredInformaticsTests() {
  const { isLoading, isAuthenticated, user } = useAuth();

  if (isLoading) {
    return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F1E7FF',gap:12}}>
      <ActivityIndicator size="large" color="#7600CF" accessibilityLabel="Авторизация тексерілуде"/>
      <Text style={{fontSize:14,color:'#79628F'}}>Жүйеге кіру тексерілуде…</Text>
    </View>;
  }

  if (!isAuthenticated) return <Redirect href="/login" />;
  return <Redirect href={['admin','teacher'].includes(user?.role || '') ? '/(admin)/dashboard' : '/(student)/dashboard'} />;
}
