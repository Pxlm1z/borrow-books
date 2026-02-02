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

export default function ManageScreen() {
    const [books, setBooks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingBook, setEditingBook] = useState<any>(null);
    const [bookForm, setBookForm] = useState({ title: '', author: '', description: '' });

    const { signOut } = useAuth();

    const fetchBooks = async () => {
        setLoading(true);
        try {
            const res = await api.get('/books');
            setBooks(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(useCallback(() => { fetchBooks(); }, []));

    const handleSaveBook = async () => {
        if (!bookForm.title || !bookForm.author) {
            Alert.alert('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อหนังสือและผู้เขียน');
            return;
        }
        try {
            editingBook
                ? await api.put(`/books/${editingBook._id}`, bookForm)
                : await api.post('/books', bookForm);

            setModalVisible(false);
            setEditingBook(null);
            setBookForm({ title: '', author: '', description: '' });
            fetchBooks();
            Alert.alert('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว');
        } catch {
            Alert.alert('ผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
        }
    };

    const handleDeleteBook = (id: string) => {
        Alert.alert('ยืนยันการลบ', 'คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลหนังสือนี้?', [
            { text: 'ยกเลิก' },
            {
                text: 'ลบข้อมูล', style: 'destructive', onPress: async () => {
                    try {
                        await api.delete(`/books/${id}`);
                        fetchBooks();
                        Alert.alert('สำเร็จ', 'ลบข้อมูลเรียบร้อยแล้ว');
                    } catch {
                        Alert.alert('ผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
                    }
                }
            }
        ]);
    };

    const renderBook = ({ item }: any) => (
        <View className="bg-white rounded-[24px] px-6 py-5 mb-4 shadow-sm border border-[#E5E0DA] flex-row justify-between items-center">
            <View className="flex-1 pr-4">
                <Text className="text-xl font-serif text-[#1A2B48]" numberOfLines={1}>
                    {item.title}
                </Text>
                <Text className="text-[12px] font-bold tracking-widest uppercase text-[#7C6A52] mt-1">
                    โดย {item.author}
                </Text>
            </View>
            <View className="flex-row">
                <TouchableOpacity
                    onPress={() => { setEditingBook(item); setBookForm(item); setModalVisible(true); }}
                    className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 items-center justify-center mr-2 shadow-sm"
                >
                    <Ionicons name="pencil" size={18} color="#1A2B48" />
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => handleDeleteBook(item._id)}
                    className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 items-center justify-center shadow-sm"
                >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-[#FDFCFB]">
            <StatusBar barStyle="dark-content" />
            <Stack.Screen options={{ headerShown: false }} />

            {/* HEADER */}
            <View className="pt-20 px-10 pb-8">
                <View className="flex-row justify-between items-end mb-6">
                    <View>
                        <Text className="text-[#7C6A52] font-bold uppercase tracking-[4px] text-[12px] mb-2 ml-1">ADMINISTRATOR</Text>
                        <Text className="text-4xl font-serif text-[#1A2B48] tracking-tight">จัดการคลัง.</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => { setEditingBook(null); setBookForm({ title: '', author: '', description: '' }); setModalVisible(true); }}
                        className="bg-[#1A2B48] h-12 w-12 rounded-2xl items-center justify-center shadow-lg active:scale-95"
                    >
                        <Ionicons name="add" size={28} color="white" />
                    </TouchableOpacity>
                </View>
                <View className="h-[1px] w-12 bg-[#E5E0DA] mt-2" />
            </View>

            {/* CONTENT */}
            <View className="flex-1 px-10 pt-4">
                {loading && books.length === 0 ? (
                    <ActivityIndicator size="small" color="#1A2B48" className="mt-20" />
                ) : (
                    <FlatList
                        data={books}
                        renderItem={renderBook}
                        keyExtractor={(item) => item._id}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 150 }}
                        ListEmptyComponent={
                            <View className="mt-20 items-center justify-center">
                                <Text className="text-[#A39D96] text-base font-medium italic text-center px-10">
                                    ยังไม่มีหนังสือในคลัง{"\n"}กดปุ่ม + เพื่อเพิ่มข้อมูล
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>

            {/* MODAL */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <View className="flex-1 bg-black/60 justify-end">
                    <View className="bg-white rounded-t-[40px] p-10 h-[85%] shadow-2xl">
                        <View className="flex-row justify-between items-center mb-10">
                            <Text className="text-3xl font-serif tracking-tight text-[#1A2B48]">
                                {editingBook ? 'แก้ไขข้อมูล' : 'เพิ่มหนังสือใหม่'}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} className="bg-slate-100 p-3 rounded-full">
                                <Ionicons name="close" size={24} color="#1A2B48" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {[
                                { field: 'title', label: 'ชื่อหนังสือ' },
                                { field: 'author', label: 'ผู้เขียน' },
                                { field: 'description', label: 'รายละเอียดหอสมุด' }
                            ].map(({ field, label }) => (
                                <View key={field} className="mb-8">
                                    <Text className="text-[12px] font-bold uppercase tracking-widest text-[#7C6A52] mb-3 ml-1">
                                        {label}
                                    </Text>
                                    <TextInput
                                        className={`text-[#1A2B48] text-lg ${field === 'description'
                                            ? 'border border-[#E5E0DA] rounded-[24px] p-6 h-48 bg-slate-50'
                                            : 'border-b-2 border-[#E5E0DA] focus:border-[#1A2B48] pb-4 px-2'
                                            }`}
                                        multiline={field === 'description'}
                                        placeholder={`กรอก${label}`}
                                        placeholderTextColor="#A39D96"
                                        value={(bookForm as any)[field]}
                                        onChangeText={(t) => setBookForm({ ...bookForm, [field]: t })}
                                    />
                                </View>
                            ))}

                            <TouchableOpacity
                                onPress={handleSaveBook}
                                className="bg-[#1A2B48] py-6 rounded-[24px] mt-6 items-center shadow-lg active:scale-95"
                            >
                                <Text className="text-white font-bold text-lg">
                                    บันทึกรายการหนังสือ
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </View>
    );
}
