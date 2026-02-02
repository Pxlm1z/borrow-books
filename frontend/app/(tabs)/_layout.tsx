import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export default function TabLayout() {
    const { role } = useAuth();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#1A2B48',
                tabBarInactiveTintColor: '#A39D96',
                tabBarShowLabel: true,
                tabBarLabelStyle: {
                    fontSize: 13,
                    fontWeight: '800',
                    marginBottom: 10,
                },
                tabBarStyle: {
                    position: 'absolute',
                    borderTopWidth: 1,
                    borderTopColor: '#E5E0DA',
                    elevation: 10,
                    height: Platform.OS === 'ios' ? 105 : 85,
                    backgroundColor: '#FDFCFB',
                    paddingTop: 12,
                    shadowColor: '#1A2B48',
                    shadowOffset: { width: 0, height: -4 },
                    shadowOpacity: 0.04,
                    shadowRadius: 10,
                },
            }}>
            <Tabs.Screen
                name="index"
                options={{
                    title: 'หน้าแรก',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? "library" : "library-outline"} size={22} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="borrow"
                options={{
                    title: 'ยืมหนังสือ',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? "add-circle" : "add-circle-outline"} size={22} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="return"
                options={{
                    title: 'คืนหนังสือ',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? "arrow-undo" : "arrow-undo-outline"} size={22} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    title: 'ประวัติ',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? "newspaper" : "newspaper-outline"} size={22} color={color} />
                    ),
                }}
            />
            {role === 'ADMIN' && (
                <Tabs.Screen
                    name="manage"
                    options={{
                        title: 'จัดการ',
                        tabBarIcon: ({ color, focused }) => (
                            <Ionicons name={focused ? "settings" : "settings-outline"} size={22} color={color} />
                        ),
                    }}
                />
            )}
        </Tabs>
    );
}

