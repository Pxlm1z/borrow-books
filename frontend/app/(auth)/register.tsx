import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    Dimensions
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import api from '../../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function RegisterScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRegister = async () => {
        if (!username || !password || !confirmPassword) {
            Alert.alert('Incomplete', 'All fields are mandatory.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Mismatch', 'Passwords must be identical.');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/register', { username, password });
            Alert.alert('Created', 'Welcome to the library. You may now login.', [
                { text: 'GO TO LOGIN', onPress: () => router.back() }
            ]);
        } catch {
            Alert.alert('Error', 'Username might be taken.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-[#FDFCFB]">
            <StatusBar barStyle="dark-content" />
            <Stack.Screen options={{ headerShown: false }} />

            <SafeAreaView className="flex-1">
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    className="flex-1"
                >
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1 }}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View className="flex-1 px-10 py-12">

                            {/* Back Button */}
                            <TouchableOpacity
                                onPress={() => router.back()}
                                className="h-12 w-12 bg-white border border-[#E5E0DA] rounded-2xl items-center justify-center mb-10 shadow-sm"
                            >
                                <Ionicons name="chevron-back" size={20} color="#1A2B48" />
                            </TouchableOpacity>

                            {/* Heading */}
                            <View className="mb-14">
                                <Text className="text-[#1A2B48] text-4xl font-serif tracking-tight leading-tight">
                                    สมัคร{"\n"}<Text className="font-light italic text-[#7C6A52]">สมาชิกใหม่</Text>
                                </Text>
                                <View className="h-[1px] w-12 bg-[#E5E0DA] mt-6" />
                            </View>

                            {/* Form */}
                            <View className="space-y-6">
                                <View>
                                    <Text className="text-[#7C6A52] text-[10px] font-bold uppercase tracking-[2px] mb-3 ml-1">
                                        ชื่อผู้ใช้ (Username)
                                    </Text>
                                    <View className="bg-white border border-[#E5E0DA] rounded-2xl px-6 py-4 flex-row items-center shadow-sm">
                                        <Ionicons name="person-outline" size={18} color="#A39D96" />
                                        <TextInput
                                            className="flex-1 ml-4 text-[#1A2B48] text-base font-medium"
                                            placeholder="เลือกชื่อผู้ใช้ของคุณ"
                                            placeholderTextColor="#A39D96"
                                            value={username}
                                            onChangeText={setUsername}
                                            autoCapitalize="none"
                                        />
                                    </View>
                                </View>

                                <View>
                                    <Text className="text-[#7C6A52] text-[10px] font-bold uppercase tracking-[2px] mb-3 mt-6 ml-1">
                                        รหัสผ่าน (Password)
                                    </Text>
                                    <View className="bg-white border border-[#E5E0DA] rounded-2xl px-6 py-4 flex-row items-center shadow-sm">
                                        <Ionicons name="lock-closed-outline" size={18} color="#A39D96" />
                                        <TextInput
                                            className="flex-1 ml-4 text-[#1A2B48] text-base font-medium"
                                            placeholder="สร้างรหัสผ่าน"
                                            placeholderTextColor="#A39D96"
                                            value={password}
                                            onChangeText={setPassword}
                                            secureTextEntry
                                        />
                                    </View>
                                </View>

                                <View>
                                    <Text className="text-[#7C6A52] text-[10px] font-bold uppercase tracking-[2px] mb-3 mt-6 ml-1">
                                        ยืนยันรหัสผ่าน (Confirm)
                                    </Text>
                                    <View className="bg-white border border-[#E5E0DA] rounded-2xl px-6 py-4 flex-row items-center shadow-sm">
                                        <Ionicons name="shield-checkmark-outline" size={18} color="#A39D96" />
                                        <TextInput
                                            className="flex-1 ml-4 text-[#1A2B48] text-base font-medium"
                                            placeholder="กรอกรหัสผ่านอีกครั้ง"
                                            placeholderTextColor="#A39D96"
                                            value={confirmPassword}
                                            onChangeText={setConfirmPassword}
                                            secureTextEntry
                                        />
                                    </View>
                                </View>
                            </View>

                            {/* Register Button */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleRegister}
                                disabled={loading}
                                className="mt-12"
                            >
                                <View className="bg-[#1A2B48] h-16 rounded-2xl items-center justify-center flex-row shadow-lg">
                                    {loading ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <>
                                            <Text className="text-white font-bold text-base tracking-wide mr-2">
                                                สร้างบัญชีสมาชิก
                                            </Text>
                                            <Ionicons name="checkmark-circle-outline" size={18} color="white" />
                                        </>
                                    )}
                                </View>
                            </TouchableOpacity>

                            {/* Footer Link */}
                            <View className="mt-10 items-center mb-8">
                                <TouchableOpacity onPress={() => router.back()} className="py-2">
                                    <Text className="text-[#7C6A52] font-medium text-sm text-center">
                                        มีบัญชีอยู่แล้ว? <Text className="text-[#1A2B48] font-bold decoration-[#1A2B48]">กลับไปยังหน้าเข้าสู่ระบบ</Text>
                                    </Text>
                                </TouchableOpacity>
                            </View>

                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}


