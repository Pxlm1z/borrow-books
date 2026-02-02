import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, TextInput, StatusBar, Animated, Dimensions } from 'react-native';
import { useFocusEffect, Stack } from 'expo-router';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface Book {
    _id: string;
    title: string;
    author: string;
    status: string;
}

export default function HomeScreen() {
    const [books, setBooks] = useState<Book[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const { signOut } = useAuth();

    const fadeAnim = useRef(new Animated.Value(0)).current;

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const res = await api.get('/books');
            setBooks(res.data);
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }).start();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchBooks();
            return () => fadeAnim.setValue(0);
        }, [])
    );

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(search.toLowerCase()) ||
        book.author.toLowerCase().includes(search.toLowerCase())
    );

    const renderItem = ({ item, index }: { item: Book, index: number }) => (
        <Animated.View
            style={{
                opacity: fadeAnim,
                transform: [{
                    translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0]
                    })
                }]
            }}
            className="mb-6"
        >
            <TouchableOpacity
                activeOpacity={0.9}
                className="bg-white border border-[#E5E0DA] rounded-[24px] p-6 shadow-sm overflow-hidden"
            >
                <View className="flex-row justify-between items-start">
                    <View className="flex-1 pr-4">
                        <Text className="text-3xl font-serif text-[#1A2B48] tracking-tight leading-tight">
                            {item.title}
                        </Text>
                        <Text className="text-[#7C6A52] font-bold uppercase tracking-[2px] text-[12px] mt-2 italic">
                            {item.author}
                        </Text>
                    </View>

                    <View className={`px-5 py-2 rounded-full border ${item.status === 'available' ? 'border-[#1A2B48] bg-[#1A2B48]' : 'border-[#E5E0DA] bg-[#F5F2EF]'}`}>
                        <Text className={`text-[12px] font-bold uppercase tracking-widest ${item.status === 'available' ? 'text-white' : 'text-[#A39D96]'}`}>
                            {item.status === 'available' ? 'ว่าง' : 'ถูกยืม'}
                        </Text>
                    </View>
                </View>

                <View className="mt-8 flex-row items-center border-t border-[#F5F2EF] pt-5">
                    <Ionicons name="library-outline" size={16} color="#7C6A52" />
                    <Text className="ml-2 text-[#A39D96] text-[12px] font-bold tracking-wider">รหัสหนังสือ {item._id.slice(-6).toUpperCase()}</Text>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );

    return (
        <View className="flex-1 bg-[#FDFCFB]">
            <StatusBar barStyle="dark-content" />
            <Stack.Screen options={{ headerShown: false }} />

            <View className="pt-20 px-10 pb-8">
                <View className="flex-row justify-between items-end mb-10">
                    <View>
                        <Text className="text-[#7C6A52] font-bold uppercase tracking-[4px] text-[13px] mb-2 ml-1">คลังหนังสือ</Text>
                        <Text className="text-5xl font-serif text-[#1A2B48] tracking-tight">หน้าแรก</Text>
                    </View>
                    <TouchableOpacity
                        onPress={signOut}
                        className="h-14 w-14 bg-white rounded-2xl items-center justify-center border border-[#E5E0DA] shadow-sm"
                    >
                        <Ionicons name="log-out-outline" size={24} color="#1A2B48" />
                    </TouchableOpacity>
                </View>

                {/* Search Bar */}
                <View className="flex-row items-center bg-white border border-[#E5E0DA] rounded-[24px] px-8 py-5 shadow-sm">
                    <Ionicons name="search-outline" size={22} color="#A39D96" />
                    <TextInput
                        className="flex-1 ml-4 text-lg font-medium text-[#1A2B48]"
                        placeholder="ค้นหาภายในคลังหนังสือ..."
                        placeholderTextColor="#A39D96"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            <View className="flex-1 px-10">
                {loading && books.length === 0 ? (
                    <ActivityIndicator size="small" color="#1A2B48" className="mt-20" />
                ) : (
                    <FlatList
                        data={filteredBooks}
                        renderItem={renderItem}
                        keyExtractor={(item) => item._id}
                        refreshing={loading}
                        onRefresh={fetchBooks}
                        contentContainerStyle={{ paddingBottom: 150 }}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View className="mt-20 items-center justify-center">
                                <View className="h-16 w-16 bg-white border border-[#E5E0DA] rounded-[24px] items-center justify-center mb-6 shadow-sm">
                                    <Ionicons name="search-outline" size={24} color="#E5E0DA" />
                                </View>
                                <Text className="text-[#A39D96] text-lg font-medium italic text-center px-10">
                                    ไม่พบรายชื่อหนังสือที่ค้นหาในคลัง
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>
        </View>
    );
}


