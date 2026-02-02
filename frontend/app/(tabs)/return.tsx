import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { useFocusEffect, Stack } from 'expo-router';
import api from '../../utils/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface Transaction {
    _id: string;
    bookTitle: string;
    bookAuthor: string;
    borrowDate: string;
    status: string;
}

export default function ReturnScreen() {
    const [borrowedBooks, setBorrowedBooks] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [returning, setReturning] = useState<string | null>(null);

    const fetchBorrowed = async () => {
        try {
            setLoading(true);
            const res = await api.get('/transactions/history');
            setBorrowedBooks(res.data.filter((t: Transaction) => t.status === 'borrowed'));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchBorrowed();
        }, [])
    );

    const handleReturn = async (transactionId: string) => {
        setReturning(transactionId);
        try {
            await api.post('/transactions/return', { transactionId });
            Alert.alert('สำเร็จ', 'ดำเนินการคืนหนังสือเรียบร้อยแล้ว');
            fetchBorrowed();
        } catch (error: any) {
            Alert.alert('ผิดพลาด', 'ไม่สามารถดำเนินการคืนหนังสือได้');
        } finally {
            setReturning(null);
        }
    };

    const renderItem = ({ item }: { item: Transaction }) => (
        <View className="mb-6 bg-white border border-[#E5E0DA] rounded-[24px] p-6 shadow-sm overflow-hidden">
            <View className="flex-row justify-between items-center">
                <View className="flex-1 pr-6">
                    <Text className="text-3xl font-serif text-[#1A2B48] tracking-tight leading-tight" numberOfLines={2}>
                        {item.bookTitle}
                    </Text>
                    <Text className="text-[#7C6A52] font-bold uppercase tracking-[2px] text-[12px] mt-2 italic">
                        {item.bookAuthor}
                    </Text>
                    <View className="mt-6 flex-row items-center pt-4 border-t border-[#F5F2EF]">
                        <Ionicons name="calendar-outline" size={14} color="#A39D96" />
                        <Text className="ml-2 text-[#A39D96] font-bold text-[12px] uppercase tracking-widest">
                            วันที่ยืม: {new Date(item.borrowDate).toLocaleDateString()}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    activeOpacity={0.9}
                    className={`h-16 w-16 bg-white rounded-2xl items-center justify-center border shadow-sm
                        ${returning === item._id ? 'border-[#E5E0DA]' : 'border-[#1A2B48]'}`}
                    onPress={() => handleReturn(item._id)}
                    disabled={returning === item._id}
                >
                    {returning === item._id ? (
                        <ActivityIndicator color="#A39D96" size="small" />
                    ) : (
                        <Ionicons name="arrow-undo-outline" size={28} color="#1A2B48" />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-[#FDFCFB]">
            <StatusBar barStyle="dark-content" />
            <Stack.Screen options={{ headerShown: false }} />

            <View className="pt-20 px-10 pb-10">
                <Text className="text-[#7C6A52] font-bold uppercase tracking-[4px] text-[13px] mb-2 ml-1">คลังหนังสือ</Text>
                <Text className="text-5xl font-serif text-[#1A2B48] tracking-tight">คืนหนังสือ</Text>
                <View className="h-[1px] w-12 bg-[#E5E0DA] mt-6" />
            </View>

            <View className="flex-1 px-10">
                {loading && borrowedBooks.length === 0 ? (
                    <ActivityIndicator size="small" color="#1A2B48" className="mt-20" />
                ) : (
                    <FlatList
                        data={borrowedBooks}
                        renderItem={renderItem}
                        keyExtractor={(item) => item._id}
                        refreshing={loading}
                        onRefresh={fetchBorrowed}
                        contentContainerStyle={{ paddingBottom: 150 }}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View className="mt-20 items-center justify-center">
                                <View className="h-16 w-16 bg-white border border-[#E5E0DA] rounded-[24px] items-center justify-center mb-6 shadow-sm" >
                                    <Ionicons name="shield-checkmark-outline" size={24} color="#E5E0DA" />
                                </View>
                                <Text className="text-[#A39D96] text-lg font-medium italic text-center px-10 leading-9">
                                    คุณไม่มีรายการหนังสือที่ค้างคืนขณะนี้
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>
        </View>
    );
}


