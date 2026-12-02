import { palette } from '../../theme';
import { notify } from '../../lib/notify';
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function AiGenerator() {
  const router = useRouter();
  
  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const handleAiGenerate = () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setTimeout(() => {
      setAiLoading(false);
      setAiTopic('');
      notify.info('Бұл мүмкіндік кейінірек қосылады. Әзірге қолмен жасау (Редактор) бөлімін пайдаланыңыз.');
    }, 1000);
  };

  return (
    <SafeAreaView className="teacher-dashboard flex-1 bg-[#F1E7FF]">
      <ScrollView className="flex-1" contentContainerClassName="p-6 md:p-10">
        
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="flex-row items-center gap-2 mb-8"
        >
          <ArrowLeft size={20} color="#59376E" />
          <Text className="text-[#59376E] font-bold">Артқа</Text>
        </TouchableOpacity>

        <View className="max-w-[800px] w-full mx-auto">
          <View className="mb-8">
            <Text className="text-[13px] text-[#79628F] mb-2">Мұғалім кабинеті  /  <Text className="text-[#7600CF] font-semibold">Сұрақ генераторы</Text></Text>
            <Text className="text-3xl md:text-4xl font-extrabold text-[#1C092C] tracking-tight">ЖИ Генераторы</Text>
            <Text className="text-[#79628F] mt-2 text-base">Жасанды интеллект сізге бірнеше секундта сұрақтар мен жауап нұсқаларын толық дайындап береді.</Text>
          </View>

          <View className="bg-[#FEFCFF] border border-[#DFC9F6] p-7 md:p-10 rounded-2xl">
            <Text className="font-bold text-[#1C092C] mb-2 ml-1 text-[13px]">Тақырыпты енгізіңіз</Text>
            <TextInput
              value={aiTopic}
              onChangeText={setAiTopic}
              placeholder="Мысалы: Кванттық физиканың негіздері, Жасанды интеллект тарихы..."
              placeholderTextColor={palette.muted}
              className="w-full px-5 py-4 border border-[#D2BCE8] rounded-xl bg-[#FCFAFF] focus:border-[#8B32D2] text-[#1C092C] text-base outline-none transition-all mb-6"
            />
            <TouchableOpacity
              onPress={handleAiGenerate}
              disabled={aiLoading || !aiTopic.trim()}
              className={`w-full py-4 rounded-xl flex-row justify-center items-center gap-2 ${!aiTopic.trim() ? 'bg-[#E7D6F7]' : 'bg-[#B8FC24]'}`}
            >
              <Sparkles size={18} color={!aiTopic.trim() ? palette.muted : palette.primaryInk} />
              <Text className={`font-extrabold text-lg ${!aiTopic.trim() ? 'text-[#79628F]' : 'text-[#1C082C]'}`}>
                {aiLoading ? 'Жасалуда...' : 'Сұрақтар жасау'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
