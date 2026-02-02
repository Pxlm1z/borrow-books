import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { useFocusEffect, Stack } from 'expo-router';
import api from '../../utils/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface Book {
    _id: string;
    title: string;
    author: string;
    status: 'AVAILABLE' | 'BORROWED';
}

export default function BorrowScreen() {
    const [availableBooks, setAvailableBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [borrowing, setBorrowing] = useState<string | null>(null);

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const res = await api.get('/books');
            setAvailableBooks(res.data.filter((b: any) => b.status === 'available'));
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchBooks();
        }, [])
    );

    const handleBorrow = async (bookId: string) => {
        setBorrowing(bookId);
        try {
            await api.post('/transactions/borrow', { bookId });
            Alert.alert('สำเร็จ', 'หนังสือถูกเพิ่มเข้าไปในรายการยืมของคุณแล้ว');
            fetchBooks();
        } catch (e: any) {
            Alert.alert('ผิดพลาด', e.response?.data?.error || 'ไม่สามารถทำรายการยืมได้');
        } finally {
            setBorrowing(null);
        }
    };

    const renderItem = ({ item }: { item: Book }) => (
        <View className="mb-6 bg-white border border-[#E5E0DA] rounded-[24px] p-6 shadow-sm overflow-hidden">
            <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-6">
                    <Text className="text-3xl font-serif text-[#1A2B48] tracking-tight leading-loose">
                        {item.title}
                    </Text>
                    <Text className="text-[#7C6A52] font-bold uppercase tracking-[2px] text-[12px] italic">
                        {item.author}
                    </Text>
                </View>

                <TouchableOpacity
                    activeOpacity={0.8}
                    className={`h-14 w-14 rounded-2xl items-center justify-center border 
                        ${borrowing === item._id ? 'bg-[#F5F2EF] border-[#E5E0DA]' : 'bg-[#1A2B48] border-[#1A2B48] shadow-sm'}`}
                    onPress={() => handleBorrow(item._id)}
                    disabled={borrowing === item._id}
                >
                    {borrowing === item._id ? (
                        <ActivityIndicator color="#A39D96" size="small" />
                    ) : (
                        <Ionicons name="add-outline" size={30} color="white" />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-[#FDFCFB]">
            <StatusBar barStyle="dark-content" />
            <Stack.Screen options={{ headerShown: false }} />

            <View className="pt-20 px-10 pb-8">
                <Text className="text-[#7C6A52] font-bold uppercase tracking-[4px] text-[13px] mb-2 ml-1">คลังหนังสือ</Text>
                <Text className="text-5xl font-serif text-[#1A2B48] tracking-tight">ยืมหนังสือ</Text>
                <View className="h-[1px] w-12 bg-[#E5E0DA] mt-6" />
            </View>

            <View className="flex-1 px-10">
                {loading ? (
                    <ActivityIndicator size="small" color="#1A2B48" className="mt-20" />
                ) : (
                    <FlatList
                        data={availableBooks}
                        renderItem={renderItem}
                        keyExtractor={(item) => item._id}
                        refreshing={loading}
                        onRefresh={fetchBooks}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 150 }}
                        ListEmptyComponent={
                            <View className="mt-20 items-center">
                                <View className="h-16 w-16 bg-white border border-[#E5E0DA] rounded-[24px] items-center justify-center mb-6 shadow-sm">
                                    <Ionicons name="book-outline" size={24} color="#E5E0DA" />
                                </View>
                                <Text className="text-[#A39D96] text-lg font-medium italic text-center px-10 leading-9">
                                    ขออภัย ขณะนี้หนังสือทั้งหมด{"\n"}ถูกยืมไปแล้ว
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>
        </View>
    );
}


