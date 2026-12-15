import { Tabs } from 'expo-router/js-tabs';
import { StyleSheet } from 'react-native';

import { strings } from '@/i18n';
import { TabIcon, radius, useTheme } from '@/ui';

/** The three tabs: chat with the coach, manage models, read diagnostics. */
export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.label,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: StyleSheet.hairlineWidth,
          borderTopLeftRadius: radius.lg,
          borderTopRightRadius: radius.lg,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: strings.nav.coach,
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name="coach" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="models"
        options={{
          title: strings.nav.models,
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name="models" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="diagnostics"
        options={{
          title: strings.nav.diagnostics,
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name="diagnostics" focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
});
