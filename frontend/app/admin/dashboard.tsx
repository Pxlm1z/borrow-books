import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
    ActivityIndicator,
    StatusBar,
    ScrollView
} from 'react-native';
import { useFocusEffect, Stack } from 'expo-router';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function AdminDashboard() {
    const [books, setBooks] = useState<any[]>([]);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'books' | 'borrows' | 'users'>('books');
    const [modalVisible, setModalVisible] = useState(false);
    const [editingBook, setEditingBook] = useState<any>(null);
    const [bookForm, setBookForm] = useState({ title: '', author: '', description: '' });

    const { signOut } = useAuth();

    const fetchData = async () => {
        setLoading(true);
        try {
            const [b, t, u] = await Promise.all([
                api.get('/books'),
                api.get('/transactions/history'),
                api.get('/auth/users')
            ]);
            setBooks(b.data);
            setTransactions(t.data);
            setUsers(u.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(useCallback(() => { fetchData(); }, []));

    const handleSaveBook = async () => {
        try {
            editingBook
                ? await api.put(`/books/${editingBook._id}`, bookForm)
                : await api.post('/books', bookForm);

            setModalVisible(false);
            setEditingBook(null);
            setBookForm({ title: '', author: '', description: '' });
            fetchData();
        } catch {
            Alert.alert('ผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
        }
    };

    /* ---------------- RENDERERS ---------------- */

    const renderBook = ({ item }: any) => (
        <View className="bg-white rounded-2xl px-6 py-5 mb-4 shadow-sm flex-row justify-between items-center">
            <View className="flex-1 pr-4">
                <Text className="text-xl font-black text-slate-900" numberOfLines={1}>
                    {item.title}
                </Text>
                <Text className="text-[10px] font-bold tracking-widest uppercase text-slate-400">
                    โดย {item.author}
                </Text>
            </View>
            <View className="flex-row">
                <TouchableOpacity
                    onPress={() => { setEditingBook(item); setBookForm(item); setModalVisible(true); }}
                    className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mr-2"
                >
                    <Ionicons name="pencil" size={16} color="#020617" />
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => Alert.alert('ยืนยันการลบ', 'คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลหนังสือนี้?', [
                        { text: 'ยกเลิก' },
                        {
                            text: 'ลบข้อมูล', style: 'destructive', onPress: async () => {
                                await api.delete(`/books/${item._id}`);
                                fetchData();
                            }
                        }
                    ])}
                    className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center"
                >
                    <Ionicons name="trash-outline" size={16} color="#020617" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderTransaction = ({ item }: any) => (
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
            <Text className="font-black text-slate-900">{item.bookTitle}</Text>
            <Text className="text-[10px] uppercase tracking-widest font-bold text-slate-400">
                ผู้ยืม: {item.userName}
            </Text>

            <View className="flex-row justify-between items-center mt-4">
                <Text className="text-slate-300 text-[10px] font-bold">
                    {new Date(item.borrowDate).toLocaleDateString()}
                </Text>
                <View className={`px-3 py-1 rounded-full ${item.status === 'returned' ? 'bg-slate-100' : 'bg-slate-900'
                    }`}>
                    <Text className={`text-[9px] font-black uppercase ${item.status === 'returned' ? 'text-slate-400' : 'text-white'
                        }`}>
                        {item.status === 'returned' ? 'คืนแล้ว' : 'ยังไม่คืน'}
                    </Text>
                </View>
            </View>
        </View>
    );

    const renderUser = ({ item }: any) => (
        <View className="bg-white rounded-2xl px-6 py-5 mb-4 shadow-sm flex-row justify-between items-center">
            <View>
                <Text className="font-black text-slate-900">{item.username}</Text>
                <Text className="text-[10px] uppercase tracking-widest font-bold text-slate-400">
                    สิทธิ์การใช้งาน: {item.role === 'ADMIN' ? 'ผู้ดูแลระบบ' : 'สมาชิกทั่วไป'}
                </Text>
            </View>
            <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center">
                <Ionicons name="person" size={18} color="#020617" />
            </View>
        </View>
    );

    /* ---------------- UI ---------------- */

    return (
        <View className="flex-1 bg-[#f7f7f7]">
            <StatusBar barStyle="dark-content" />
            <Stack.Screen options={{ headerShown: false }} />

            {/* HEADER */}
            <View className="pt-20 px-8 pb-8 border-b border-slate-200 bg-white">
                <View className="flex-row justify-between items-center">
                    <View>
                        <Text className="text-[10px] uppercase tracking-widest font-bold text-[#7C6A52]">
                            ระบบจัดการหอสมุด (ADMIN)
                        </Text>
                        <Text className="text-4xl font-black tracking-tight text-[#1A2B48]">
                            แผงควบคุม
                        </Text>
                    </View>
                    <TouchableOpacity onPress={signOut}>
                        <View className="bg-slate-100 p-3 rounded-2xl">
                            <Ionicons name="log-out-outline" size={24} color="#020617" />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View className="flex-row mt-8 space-x-8">
                    {([['books', 'หนังสือ'], ['borrows', 'การยืม'], ['users', 'สมาชิก']] as const).map(([tab, label]) => (
                        <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)}>
                            <Text className={`text-[13px] font-black tracking-tight pb-2
                ${activeTab === tab ? 'text-[#1A2B48] border-b-2 border-[#1A2B48]' : 'text-slate-300'}`}>
                                {label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* CONTENT */}
            <View className="flex-1 px-8 pt-8">
                {activeTab === 'books' && (
                    <TouchableOpacity
                        onPress={() => { setEditingBook(null); setBookForm({ title: '', author: '', description: '' }); setModalVisible(true); }}
                        className="bg-[#1A2B48] py-4 rounded-2xl mb-6 items-center flex-row justify-center shadow-md active:scale-95"
                    >
                        <Ionicons name="add" size={20} color="white" />
                        <Text className="text-white font-black tracking-tight text-[13px] ml-2">
                            เพิ่มรายการหนังสือใหม่
                        </Text>
                    </TouchableOpacity>
                )}

                {loading ? (
                    <ActivityIndicator size="large" color="#1A2B48" />
                ) : (
                    <FlatList
                        data={activeTab === 'books' ? books : activeTab === 'borrows' ? transactions : users}
                        renderItem={activeTab === 'books' ? renderBook : activeTab === 'borrows' ? renderTransaction : renderUser}
                        keyExtractor={(item) => item._id}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 120 }}
                    />
                )}
            </View>

            {/* MODAL */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <View className="flex-1 bg-black/60 justify-end">
                    <View className="bg-white rounded-t-[40px] p-10 h-[85%] shadow-2xl">
                        <View className="flex-row justify-between items-center mb-10">
                            <Text className="text-3xl font-black tracking-tight text-[#1A2B48]">
                                {editingBook ? 'แก้ไขข้อมูล' : 'เพิ่มข้อมูลใหม่'}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} className="bg-slate-100 p-2 rounded-full">
                                <Ionicons name="close" size={24} color="#020617" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {[
                                { field: 'title', label: 'ชื่อหนังสือ' },
                                { field: 'author', label: 'ผู้เขียน' },
                                { field: 'description', label: 'รายละเอียด' }
                            ].map(({ field, label }) => (
                                <View key={field} className="mb-8">
                                    <Text className="text-[10px] font-black uppercase tracking-widest text-[#7C6A52] mb-3">
                                        {label}
                                    </Text>
                                    <TextInput
                                        className={`text-lg text-black ${field === 'description'
                                            ? 'border border-slate-200 rounded-2xl p-5 h-40'
                                            : 'border-b-2 border-slate-200 focus:border-[#1A2B48] pb-3'
                                            }`}
                                        multiline={field === 'description'}
                                        placeholder={`กรอก${label}`}
                                        value={(bookForm as any)[field]}
                                        onChangeText={(t) => setBookForm({ ...bookForm, [field]: t })}
                                    />
                                </View>
                            ))}

                            <TouchableOpacity
                                onPress={handleSaveBook}
                                className="bg-[#1A2B48] py-5 rounded-2xl mt-6 items-center shadow-lg active:scale-95"
                            >
                                <Text className="text-white font-black tracking-tight text-base">
                                    บันทึกข้อมูล
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </View>
    );
}
