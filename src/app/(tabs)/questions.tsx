import { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuestions } from '../../business/hooks/use-questions';
import { useUnreadNotificationCount } from '../../business/hooks/use-notifications';
import { HeaderActionIcon } from '../../components/header-action-icon';

const COLORS = {
  primary: '#078B35',
  darkGreen: '#105C2B',
  lightGreen: '#EAF6ED',
  background: '#F6F8F6',
  white: '#FFFFFF',
  text: '#1D2921',
  secondary: '#78847B',
  border: '#E9EEE9',
  orange: '#F59E0B',
  blue: '#3B82F6',
};

const CATEGORIES = [
  'All',
  'Crops',
  'Livestock',
  'Poultry',
  'Irrigation',
  'Agribusiness',
];

export default function QuestionsScreen() {
  const insets = useSafeAreaInsets();
  const { questions, loading, refresh } = useQuestions();
  const { count: unreadNotifications } = useUnreadNotificationCount();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTab, setSelectedTab] = useState('All');

  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        question.category === selectedCategory;

      const matchesTab =
        selectedTab === 'All' ||
        (selectedTab === 'Answered' &&
          question.status === 'answered') ||
        (selectedTab === 'Unanswered' &&
          question.status === 'unanswered');

      const matchesSearch =
        question.title.toLowerCase().includes(search.toLowerCase()) ||
        question.description.toLowerCase().includes(search.toLowerCase()) ||
        question.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesTab && matchesSearch;
    });
  }, [questions, search, selectedCategory, selectedTab]);

  const handleAskQuestion = () => {
  router.push('/questions/ask');
};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Safe area */}
      <View
        style={{
          height: insets.top,
          backgroundColor: COLORS.white,
        }}
      />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Community Questions</Text>
          <Text style={styles.headerSubtitle}>
            Learn and grow together 🌱
          </Text>
        </View>

        <HeaderActionIcon
          name="notifications-outline"
          size={23}
          count={unreadNotifications}
          onPress={() => router.push('/notifications' as any)}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
      >
        {/* Search + Ask icon button */}
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={21} color={COLORS.secondary} />

            <TextInput
              placeholder="Search farming questions..."
              placeholderTextColor="#9AA59D"
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
            />

            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={20} color={COLORS.secondary} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.askIconButton}
            onPress={handleAskQuestion}
            activeOpacity={0.85}
            accessibilityLabel="Ask a question"
          >
            <Ionicons name="add-circle-outline" size={23} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Browse Categories</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;

            return (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  active && styles.activeCategoryChip,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.activeCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Questions heading */}
        <View style={styles.questionsHeading}>
          <View>
            <Text style={styles.sectionTitle}>Farmer Discussions</Text>
            <Text style={styles.questionsSubtitle}>
              Share knowledge and find answers
            </Text>
          </View>

          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="options-outline" size={20} color={COLORS.darkGreen} />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {['All', 'Unanswered', 'Answered'].map((tab) => {
            const active = selectedTab === tab;

            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setSelectedTab(tab)}
                style={[styles.tab, active && styles.activeTab]}
              >
                <Text style={[styles.tabText, active && styles.activeTabText]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Question cards */}
        {filteredQuestions.length > 0 ? (
          filteredQuestions.map((question) => (
            <TouchableOpacity
              key={question.id}
              style={styles.questionCard}
              activeOpacity={0.9}
              onPress={() => router.push(`/questions/${question.id}`)}
            >
              {/* User information */}
              <View style={styles.userRow}>
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: question.color },
                  ]}
                >
                  <Text
                    style={[
                      styles.avatarText,
                      { color: question.avatarColor },
                    ]}
                  >
                    {question.initials}
                  </Text>
                </View>

                <View style={styles.userInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.userName}>{question.name}</Text>

                    {question.verified && (
                      <Ionicons
                        name="checkmark-circle"
                        size={15}
                        color={COLORS.primary}
                      />
                    )}
                  </View>

                  <Text style={styles.userMeta}>
                    {question.location} · {question.time}
                  </Text>
                </View>

                <TouchableOpacity>
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={21}
                    color={COLORS.secondary}
                  />
                </TouchableOpacity>
              </View>

              {/* Category and status */}
              <View style={styles.badgesRow}>
                <View style={styles.questionCategory}>
                  <Text style={styles.questionCategoryText}>
                    {question.category}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    question.status === 'unanswered'
                      ? styles.unansweredBadge
                      : styles.answeredBadge,
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor:
                          question.status === 'unanswered'
                            ? COLORS.orange
                            : COLORS.primary,
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          question.status === 'unanswered'
                            ? '#B7791F'
                            : COLORS.primary,
                      },
                    ]}
                  >
                    {question.status === 'unanswered'
                      ? 'Needs answer'
                      : 'Answered'}
                  </Text>
                </View>
              </View>

              {/* Question */}
              <Text style={styles.questionTitle}>{question.title}</Text>

              <Text style={styles.questionDescription} numberOfLines={3}>
                {question.description}
              </Text>

              <View style={styles.cardDivider} />

              {/* Engagement */}
              <View style={styles.engagementRow}>
                <View style={styles.engagementItem}>
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={18}
                    color={COLORS.primary}
                  />
                  <Text style={styles.engagementText}>
                    {question.answers} Answers
                  </Text>
                </View>

                <View style={styles.engagementItem}>
                  <Ionicons
                    name="eye-outline"
                    size={18}
                    color={COLORS.secondary}
                  />
                  <Text style={styles.engagementText}>
                    {question.views} Views
                  </Text>
                </View>

                <TouchableOpacity style={styles.viewButton} onPress={() => router.push(`/questions/${question.id}`)}>
                  <Text style={styles.viewButtonText}>View</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={35}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.emptyTitle}>No questions found</Text>
            <Text style={styles.emptyDescription}>
              Try another search or category, or be the first to ask a question.
            </Text>

            <TouchableOpacity
              style={styles.emptyButton}
              onPress={handleAskQuestion}
            >
              <Text style={styles.emptyButtonText}>Ask a Question</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Bottom spacing */}
        <View style={{ height: 25 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 68,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 3,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 17,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 22,
  },

  searchContainer: {
    flex: 1,
    height: 50,
    backgroundColor: COLORS.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },

  askIconButton: {
    width: 50,
    height: 50,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
  },

  sectionHeader: {
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },

  categoriesContainer: {
    gap: 9,
    paddingBottom: 22,
  },

  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeCategoryChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },

  activeCategoryText: {
    color: COLORS.white,
  },

  questionsHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  questionsSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  filterButton: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#EDEFEF',
    padding: 4,
    borderRadius: 12,
    marginBottom: 15,
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 9,
  },

  activeTab: {
    backgroundColor: COLORS.white,
    elevation: 2,
  },

  tabText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondary,
  },

  activeTabText: {
    color: COLORS.primary,
    fontWeight: '800',
  },

  questionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#EDF0ED',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.035,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 13,
    fontWeight: '800',
  },

  userInfo: {
    flex: 1,
    marginLeft: 10,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  userName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },

  userMeta: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },

  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 15,
    marginBottom: 11,
  },

  questionCategory: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },

  questionCategoryText: {
    color: COLORS.darkGreen,
    fontSize: 10,
    fontWeight: '700',
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    gap: 5,
  },

  answeredBadge: {
    backgroundColor: '#EAF6ED',
  },

  unansweredBadge: {
    backgroundColor: '#FFF5E5',
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },

  questionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 22,
  },

  questionDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },

  engagementRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  engagementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginRight: 15,
  },

  engagementText: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: '600',
  },

  viewButton: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },

  viewButtonText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },

  emptyState: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 25,
    marginTop: 5,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },

  emptyDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 8,
  },

  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 16,
  },

  emptyButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
});