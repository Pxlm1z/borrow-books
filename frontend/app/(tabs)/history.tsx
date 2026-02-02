import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, StatusBar, TouchableOpacity } from 'react-native';
import { useFocusEffect, Stack } from 'expo-router';
import api from '../../utils/api';
import { Ionicons } from '@expo/vector-icons';

interface Transaction {
    _id: string;
    bookTitle: string;
    bookAuthor: string;
    borrowDate: string;
    returnDate: string | null;
    status: string;
}

export default function HistoryScreen() {
    const [history, setHistory] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const res = await api.get('/transactions/history');
            setHistory(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchHistory();
        }, [])
    );

    const renderItem = ({ item }: { item: Transaction }) => (
        <View className="mb-6 bg-white border border-[#E5E0DA] rounded-[24px] p-6 shadow-sm">
            <View className="flex-row justify-between items-start">
                <View className="flex-1 pr-4">
                    <Text className="text-3xl font-serif text-[#1A2B48] tracking-tight leading-tight">{item.bookTitle}</Text>
                    <Text className="text-[#7C6A52] font-bold uppercase tracking-[2px] text-[12px] mt-1 italic">{item.bookAuthor}</Text>
                </View>
                <View className={`px-5 py-2 rounded-full border ${item.status === 'returned' ? 'bg-[#F5F2EF] border-[#E5E0DA]' : 'bg-[#1A2B48] border-[#1A2B48]'}`}>
                    <Text className={`text-[12px] font-bold uppercase tracking-widest ${item.status === 'returned' ? 'text-[#A39D96]' : 'text-white'}`}>
                        {item.status === 'returned' ? 'คืนแล้ว' : 'ยังไม่คืน'}
                    </Text>
                </View>
            </View>

            <View className="mt-6 flex-row items-center pt-5 border-t border-[#F5F2EF]">
                <Ionicons name="calendar-outline" size={16} color="#7C6A52" />
                <View className="flex-row items-center ml-2">
                    <Text className="text-[#A39D96] font-bold text-[11px] uppercase tracking-wider">
                        ยืมเมื่อ: {new Date(item.borrowDate).toLocaleDateString()}
                    </Text>
                    {item.returnDate && (
                        <>
                            <View className="w-1 h-1 bg-[#E5E0DA] rounded-full mx-3" />
                            <Text className="text-[#7C6A52] font-bold text-[11px] uppercase tracking-wider">
                                คืนเมื่อ: {new Date(item.returnDate).toLocaleDateString()}
                            </Text>
                        </>
                    )}
                </View>
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-[#FDFCFB]">
            <StatusBar barStyle="dark-content" />
            <Stack.Screen options={{ headerShown: false }} />

            <View className="pt-20 px-10 pb-10">
                <Text className="text-[#7C6A52] font-bold uppercase tracking-[4px] text-[13px] mb-2 ml-1">คลังหนังสือ</Text>
                <Text className="text-5xl font-serif text-[#1A2B48] tracking-tight">ประวัติการใช้งาน</Text>
                <View className="h-[1px] w-12 bg-[#E5E0DA] mt-6" />
            </View>

            <View className="flex-1 px-10">
                {loading && history.length === 0 ? (
                    <ActivityIndicator size="small" color="#1A2B48" className="mt-20" />
                ) : (
                    <FlatList
                        data={history}
                        renderItem={renderItem}
                        keyExtractor={(item) => item._id}
                        refreshing={loading}
                        onRefresh={fetchHistory}
                        contentContainerStyle={{ paddingBottom: 150 }}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View className="mt-20 items-center">
                                <View className="h-16 w-16 bg-white border border-[#E5E0DA] rounded-[24px] items-center justify-center mb-6 shadow-sm">
                                    <Ionicons name="newspaper-outline" size={24} color="#E5E0DA" />
                                </View>
                                <Text className="text-[#A39D96] text-lg font-medium italic text-center px-10 leading-9">
                                    ยังไม่มีประวัติการยืม-คืนหนังสือในขณะนี้
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>
        </View>
    );
}

