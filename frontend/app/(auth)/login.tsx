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
import { Link, Stack } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn } = useAuth();

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Required', 'Please enter your credentials.');
            return;
        }
        setLoading(true);
        try {
            const res = await api.post('/auth/login', { username, password });
            signIn(res.data.token, res.data.role);
        } catch {
            Alert.alert('Login Error', 'Invalid username or password.');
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
                        <View className="flex-1 px-10 justify-center py-12">

                            {/* Logo Section */}
                            <View className="mb-16 items-center">
                                <View className="h-20 w-20 bg-[#1A2B48] rounded-[24px] items-center justify-center mb-8 shadow-xl">
                                    <Ionicons name="book-outline" size={38} color="#FDFCFB" />
                                </View>
                                <Text className="text-[#1A2B48] text-4xl font-serif text-center tracking-tight leading-tight">
                                    หอสมุด{"\n"}<Text className="font-light italic text-[#7C6A52]">The Archive</Text>
                                </Text>
                                <View className="h-[1px] w-12 bg-[#E5E0DA] mt-6" />
                            </View>

                            {/* Input Form */}
                            <View className="space-y-6">
                                <View>
                                    <Text className="text-[#7C6A52] text-[13px] font-bold uppercase tracking-[2px] mb-3 ml-1">
                                        ชื่อผู้ใช้ (Username)
                                    </Text>
                                    <View className="bg-white border border-[#E5E0DA] rounded-2xl px-6 py-4 flex-row items-center shadow-sm">
                                        <Ionicons name="person-outline" size={20} color="#A39D96" />
                                        <TextInput
                                            className="flex-1 ml-4 text-[#1A2B48] text-lg font-medium"
                                            placeholder="กรอกชื่อผู้ใช้ของคุณ"
                                            placeholderTextColor="#A39D96"
                                            value={username}
                                            onChangeText={setUsername}
                                            autoCapitalize="none"
                                        />
                                    </View>
                                </View>

                                <View>
                                    <Text className="text-[#7C6A52] text-[13px] font-bold uppercase tracking-[2px] mb-3 mt-6 ml-1">
                                        รหัสผ่าน (Password)
                                    </Text>
                                    <View className="bg-white border border-[#E5E0DA] rounded-2xl px-6 py-4 flex-row items-center shadow-sm">
                                        <Ionicons name="lock-closed-outline" size={20} color="#A39D96" />
                                        <TextInput
                                            className="flex-1 ml-4 text-[#1A2B48] text-lg font-medium"
                                            placeholder="กรอกรหัสผ่านของคุณ"
                                            placeholderTextColor="#A39D96"
                                            value={password}
                                            onChangeText={setPassword}
                                            secureTextEntry
                                        />
                                    </View>
                                </View>
                            </View>

                            {/* Action Button */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleLogin}
                                disabled={loading}
                                className="mt-12"
                            >
                                <View className="bg-[#1A2B48] h-16 rounded-2xl items-center justify-center flex-row shadow-lg">
                                    {loading ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <>
                                            <Text className="text-white font-bold text-lg tracking-wide mr-2">
                                                เข้าสู่ระบบ
                                            </Text>
                                            <Ionicons name="chevron-forward" size={20} color="white" />
                                        </>
                                    )}
                                </View>
                            </TouchableOpacity>

                            {/* Admin Shortcut */}
                            <View className="mt-8 items-center">
                                <Link href="/admin/dashboard" asChild>
                                    <TouchableOpacity className="py-3 px-8 bg-slate-100 rounded-2xl border border-slate-200">
                                        <View className="flex-row items-center">
                                            <Ionicons name="shield-checkmark" size={16} color="#1A2B48" />
                                            <Text className="text-[#1A2B48] font-bold text-sm ml-2">
                                                เข้าสู่ระบบสำหรับแอดมิน
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                </Link>
                            </View>

                            {/* Secondary Action */}
                            <View className="mt-10 items-center">
                                <Link href="/(auth)/register" asChild>
                                    <TouchableOpacity className="py-2">
                                        <Text className="text-[#7C6A52] font-medium text-base">
                                            ยังไม่มีบัญชี? <Text className="text-[#1A2B48] font-bold">สมัครสมาชิกที่นี่</Text>
                                        </Text>
                                    </TouchableOpacity>
                                </Link>
                            </View>

                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}


