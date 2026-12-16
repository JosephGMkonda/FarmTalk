
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs, router } from 'expo-router';

const COLORS = {
  primary: '#078B35',
  inactive: '#737B76',
  background: '#FFFFFF',
  border: '#E8EFE9',
};

function CustomTabBar({ state }: { state: any }) {
  const tabs = [
    {
      name: 'home',
      label: 'Home',
      activeIcon: 'home',
      inactiveIcon: 'home-outline',
    },
    {
      name: 'explore',
      label: 'Explore',
      activeIcon: 'search',
      inactiveIcon: 'search-outline',
    },
    {
      name: 'post',
      label: 'Post',
      activeIcon: 'add',
      inactiveIcon: 'add',
    },
    {
      name: 'questions',
      label: 'Questions',
      activeIcon: 'chatbubble-ellipses',
      inactiveIcon: 'chatbubble-ellipses-outline',
    },
    {
      name: 'profile',
      label: 'Profile',
      activeIcon: 'person',
      inactiveIcon: 'person-outline',
    },
  ] as const;

  const renderTab = (tab: typeof tabs[number], index: number) => {
    const isActive = state.index === index;
    const isCenter = tab.name === 'post';

    const onPress = () => {
  if (!isActive) {
    router.navigate(`/(tabs)/${tab.name}` as any);
  }
};

    if (isCenter) {
      return (
        <TouchableOpacity
          key={tab.name}
          style={styles.centerTab}
          onPress={onPress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Create a post"
        >
          <View style={styles.centerButton}>
            <Ionicons
              name="add"
              size={32}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.centerLabel}>
            Post
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        key={tab.name}
        style={styles.tab}
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: isActive }}
      >
        <Ionicons
          name={isActive ? tab.activeIcon as any : tab.inactiveIcon as any}
          size={24}
          color={isActive ? COLORS.primary : COLORS.inactive}
        />

        <Text
          style={[
            styles.label,
            isActive && styles.activeLabel,
          ]}
        >
          {tab.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[styles.tabBar, { paddingBottom: 8 }]}
    >
      <View style={styles.row}>
        {tabs.map((tab, index) => renderTab(tab, index))}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
      }}
      tabBar={CustomTabBar}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="post" />
      <Tabs.Screen name="questions" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 12,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  row: {
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },

  label: {
    fontSize: 10,
    color: COLORS.inactive,
    fontWeight: '500',
  },

  activeLabel: {
    color: COLORS.primary,
    fontWeight: '800',
  },

  centerTab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -15,
  },

  centerButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },

  centerLabel: {
    fontSize: 10,
    color: COLORS.inactive,
    fontWeight: '600',
    marginTop: 3,
  },
});
