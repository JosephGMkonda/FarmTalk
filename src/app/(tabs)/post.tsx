
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
   Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { usePost } from '../../business/hooks/use-post';
import { useProfile } from '../../business/hooks/use-profile';
import { useAuth } from '../../business/hooks/use-auth';
import { UserAvatar } from '../../components/user-avatar';
import { GetPostUseCase } from '../../business/use-cases/get-post.use-case';
import { UpdatePostUseCase } from '../../business/use-cases/update-post.use-case';

const COLORS = {
  primary: '#078B35',
  darkGreen: '#105C2B',
  lightGreen: '#EAF6ED',
  background: '#F6F8F6',
  white: '#FFFFFF',
  text: '#1D2921',
  secondary: '#78847B',
  border: '#E9EEE9',
};

const CATEGORIES = [
  { name: 'Crops', icon: 'leaf-outline' },
  { name: 'Livestock', icon: 'paw-outline' },
  { name: 'Poultry', icon: 'egg-outline' },
  { name: 'Irrigation', icon: 'water-outline' },
  { name: 'Agribusiness', icon: 'trending-up-outline' },
];

export default function CreatePostScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; type?: string }>();
  const editId = params.id;
  const isEdit = !!editId;
  const [postType, setPostType] = useState(params.type === 'article' ? 'article' : 'advice');
  const [loadingEdit, setLoadingEdit] = useState(isEdit);
  const [selectedMedia, setSelectedMedia] = useState<
  ImagePicker.ImagePickerAsset[]
>([]);

  const [postText, setPostText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Crops');
  const [audience, setAudience] = useState('Everyone');
  const { createPost } = usePost();
  const { profile } = useProfile();
  const { session } = useAuth();

  const displayName = profile?.username || session?.user?.email?.split('@')[0] || 'Farmer';

  useEffect(() => {
    if (!editId) return;
    (async () => {
      try {
        const post = await new GetPostUseCase().execute(editId);
        setPostText(post.content || post.title || '');
        setPostType(post.post_type || 'advice');
        const firstTag = post.tags?.[0]?.name;
        if (firstTag && CATEGORIES.some((c) => c.name === firstTag)) {
          setSelectedCategory(firstTag);
        }
      } catch (err) {
        Alert.alert('Error', err instanceof Error ? err.message : 'Failed to load post');
      } finally {
        setLoadingEdit(false);
      }
    })();
  }, [editId]);

  const handlePublish = async () => {
    if (!postText.trim()) {
      Alert.alert('Empty post', `Please write something before ${isEdit ? 'saving' : 'publishing'}.`);
      return;
    }

    const media = selectedMedia.map((item, index) => {
      const isVideo = item.type === 'video';
      const extFromUri = item.uri.split('.').pop();
      const fallbackExt = isVideo ? 'mp4' : 'jpg';
      const name = item.fileName || `media-${Date.now()}-${index}.${extFromUri || fallbackExt}`;
      const type = item.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg');
      return { uri: item.uri, name, type };
    });

    if (isEdit && editId) {
      try {
        await new UpdatePostUseCase().execute(editId, {
          title: postText.trim(),
          content: postText.trim(),
          postType,
          tagsNames: [selectedCategory],
          media,
        });
        router.back();
      } catch (err) {
        Alert.alert('Save Failed', err instanceof Error ? err.message : 'Your post could not be saved.');
      }
      return;
    }

    const { success, error } = await createPost({
      title: postText.trim(),
      content: postText.trim(),
      postType,
      tagsNames: [selectedCategory],
      media,
    });

    if (success) {
      setPostText('');
      setSelectedMedia([]);
      router.replace('/(tabs)/home');
    } else {
      Alert.alert(
        'Publish Failed',
        error || 'Your post could not be created. Please try again.'
      );
    }
  };

  const pickMedia = async (
  mediaType: 'images' | 'videos' | 'mixed'
) => {
  try {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Permission required',
        'Please allow FarmTalk to access your media library.'
      );
      return;
    }

    const mediaTypes =
      mediaType === 'mixed'
        ? ['images', 'videos'] as const
        : [mediaType] as const;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: [...mediaTypes],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) {
      return;
    }

    setSelectedMedia((previous) => {
      const existingUris = new Set(previous.map((item) => item.uri));

      const newAssets = result.assets.filter(
        (item) => !existingUris.has(item.uri)
      );

      const combined = [...previous, ...newAssets];

      if (combined.length > 10) {
        Alert.alert(
          'Media limit reached',
          'You can attach a maximum of 10 photos and videos.'
        );
      }

      return combined.slice(0, 10);
    });
  } catch (error) {
    console.error('Media picker error:', error);

    Alert.alert(
      'Error',
      'Unable to open your media library. Please try again.'
    );
  }
};

const removeMedia = (uri: string) => {
  setSelectedMedia((previous) =>
    previous.filter((item) => item.uri !== uri)
  );
};



  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={{ height: insets.top, backgroundColor: COLORS.white }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={23} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {isEdit ? 'Edit Post' : postType === 'article' ? 'Write Article' : 'Create Post'}
        </Text>

        <TouchableOpacity
          style={[
            styles.publishButton,
            !postText.trim() && styles.disabledPublishButton,
          ]}
          onPress={handlePublish}
        >
          <Text style={styles.publishButtonText}>{isEdit ? 'Save' : 'Publish'}</Text>
        </TouchableOpacity>
      </View>

      {loadingEdit && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* User Profile */}
        <View style={styles.userSection}>
          <UserAvatar
            uri={profile?.avatar_url}
            name={displayName}
            size={48}
            radius={16}
          />

          <View style={styles.userDetails}>
            <Text style={styles.userName}>{displayName}</Text>
            <Text style={styles.userSubtitle}>Sharing with the community</Text>
          </View>

          <TouchableOpacity style={styles.audienceButton}>
            <Ionicons name="globe-outline" size={15} color={COLORS.darkGreen} />
            <Text style={styles.audienceText}>{audience}</Text>
            <Ionicons name="chevron-down" size={14} color={COLORS.darkGreen} />
          </TouchableOpacity>
        </View>

        {/* Post Text */}
        <View style={styles.editorContainer}>
          <TextInput
            style={styles.postInput}
            placeholder="What's happening on your farm today?"
            placeholderTextColor="#A1AAA3"
            multiline
            textAlignVertical="top"
            value={postText}
            onChangeText={setPostText}
            maxLength={2000}
          />

          <View style={styles.characterRow}>
            <Text style={styles.writingHint}>
              Share your knowledge with other farmers ðŸŒ±
            </Text>

            <Text style={styles.characterCount}>
              {postText.length}/2000
            </Text>
          </View>
        </View>

        
       {/* Media Options */}
<View style={styles.section}>
  <View style={styles.sectionHeadingRow}>
    <Text style={styles.sectionTitle}>Add to your post</Text>

    <Text style={styles.optionalText}>
      {selectedMedia.length}/10 selected
    </Text>
  </View>

  <View style={styles.mediaOptions}>
    <TouchableOpacity
      style={styles.mediaOption}
      onPress={() => pickMedia('images')}
    >
      <View style={[styles.mediaIcon, { backgroundColor: '#E7F6EA' }]}>
        <Ionicons name="image-outline" size={24} color="#078B35" />
      </View>

      <Text style={styles.mediaLabel}>Photos</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.mediaOption}
      onPress={() => pickMedia('videos')}
    >
      <View style={[styles.mediaIcon, { backgroundColor: '#EAF1FF' }]}>
        <Ionicons name="videocam-outline" size={24} color="#4778D8" />
      </View>

      <Text style={styles.mediaLabel}>Videos</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.mediaOption}
      onPress={() => pickMedia('mixed')}
    >
      <View style={[styles.mediaIcon, { backgroundColor: '#F2EAFE' }]}>
        <Ionicons name="layers-outline" size={24} color="#8A5BC0" />
      </View>

      <Text style={styles.mediaLabel}>Mixed media</Text>
    </TouchableOpacity>
  </View>
</View>



{/* Selected Media Preview */}
{selectedMedia.length > 0 && (
  <View style={styles.previewSection}>
    <View style={styles.sectionHeadingRow}>
      <View>
        <Text style={styles.sectionTitle}>Selected media</Text>

        <Text style={styles.previewSubtitle}>
          Photos and videos in your post
        </Text>
      </View>

      <TouchableOpacity onPress={() => setSelectedMedia([])}>
        <Text style={styles.clearMedia}>Remove all</Text>
      </TouchableOpacity>
    </View>

    <View style={styles.mediaPreviewGrid}>
      {selectedMedia.map((item, index) => {
        const isVideo = item.type === 'video';

        return (
          <View key={item.uri} style={styles.mediaPreviewItem}>
            {isVideo ? (
              <View style={styles.videoPreview}>
                <Ionicons
                  name="videocam"
                  size={32}
                  color={COLORS.white}
                />

                <Text style={styles.videoPreviewText}>
                  VIDEO
                </Text>

                {item.duration != null && (
                  <Text style={styles.videoDuration}>
                    {Math.round(item.duration / 1000)} sec
                  </Text>
                )}
              </View>
            ) : (
              <Image
                source={{ uri: item.uri }}
                style={styles.previewImage}
              />
            )}

            <TouchableOpacity
              style={styles.removeMediaButton}
              onPress={() => removeMedia(item.uri)}
            >
              <Ionicons
                name="close"
                size={15}
                color={COLORS.white}
              />
            </TouchableOpacity>

            <View style={styles.mediaNumber}>
              <Text style={styles.mediaNumberText}>
                {index + 1}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  </View>
)}
        {/* Category */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <Text style={styles.sectionTitle}>Post Category</Text>
            <Text style={styles.optionalText}>Choose one</Text>
          </View>

          <View style={styles.categoriesGrid}>
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category.name;

              return (
                <TouchableOpacity
                  key={category.name}
                  onPress={() => setSelectedCategory(category.name)}
                  style={[
                    styles.categoryItem,
                    active && styles.activeCategoryItem,
                  ]}
                >
                  <Ionicons
                    name={category.icon as any}
                    size={18}
                    color={active ? COLORS.primary : COLORS.secondary}
                  />

                  <Text
                    style={[
                      styles.categoryLabel,
                      active && styles.activeCategoryLabel,
                    ]}
                  >
                    {category.name}
                  </Text>

                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={15}
                      color={COLORS.primary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Post Tips */}
        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons name="bulb-outline" size={21} color="#D28A19" />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>A tip for better engagement</Text>
            <Text style={styles.tipDescription}>
              Add useful details, share your experience and include photos
              where possible. Your knowledge can help another farmer!
            </Text>
          </View>
        </View>

        {/* Publish Button */}
        <TouchableOpacity
          style={[
            styles.bottomPublishButton,
            !postText.trim() && styles.disabledPublishButton,
          ]}
          onPress={handlePublish}
          activeOpacity={0.85}
        >
          <Ionicons name="paper-plane-outline" size={19} color={COLORS.white} />
          <Text style={styles.bottomPublishText}>{isEdit ? 'Save Changes' : 'Publish Post'}</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          {isEdit
            ? 'By saving, you agree to keep FarmTalk helpful and respectful.'
            : 'By publishing, you agree to keep FarmTalk helpful and respectful.'}
        </Text>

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

  loadingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 62,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    zIndex: 5,
  },

  header: {
    height: 62,
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },

  publishButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 9,
  },

  disabledPublishButton: {
    opacity: 0.45,
  },

  publishButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },

  scrollContent: {
    padding: 16,
  },

  userSection: {
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  avatar: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  userDetails: {
    flex: 1,
    marginLeft: 11,
  },

  userName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },

  userSubtitle: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },

  audienceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 8,
  },

  audienceText: {
    color: COLORS.darkGreen,
    fontSize: 10,
    fontWeight: '700',
  },

  editorContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    minHeight: 215,
    marginBottom: 17,
  },

  postInput: {
    minHeight: 155,
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.text,
  },

  characterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  writingHint: {
    color: COLORS.secondary,
    fontSize: 10,
  },

  characterCount: {
    color: COLORS.secondary,
    fontSize: 10,
  },

  section: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },

  mediaOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 17,
  },

  mediaOption: {
    alignItems: 'center',
    width: '23%',
  },

  mediaIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mediaLabel: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },

  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },

  optionalText: {
    color: COLORS.secondary,
    fontSize: 10,
  },

  categoriesGrid: {
    gap: 9,
  },

  categoryItem: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 11,
  },

  activeCategoryItem: {
    backgroundColor: COLORS.lightGreen,
    borderColor: COLORS.primary,
  },

  categoryLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },

  activeCategoryLabel: {
    color: COLORS.darkGreen,
    fontWeight: '800',
  },

  tipCard: {
    backgroundColor: '#FFF9EC',
    borderRadius: 13,
    padding: 14,
    flexDirection: 'row',
    gap: 11,
    marginBottom: 18,
  },

  tipIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: '#FFF0CF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tipTitle: {
    color: '#805A16',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 5,
  },

  tipDescription: {
    color: '#8A744C',
    fontSize: 11,
    lineHeight: 17,
  },

  bottomPublishButton: {
    height: 51,
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  bottomPublishText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },

  footerText: {
    textAlign: 'center',
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 12,
    lineHeight: 16,
  },


  previewSection: {
  backgroundColor: COLORS.white,
  borderRadius: 15,
  padding: 15,
  marginBottom: 15,
},

previewSubtitle: {
  color: COLORS.secondary,
  fontSize: 10,
  marginTop: 4,
},

clearMedia: {
  color: '#D94B4B',
  fontSize: 11,
  fontWeight: '700',
},

mediaPreviewGrid: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 10,
  marginTop: 15,
},

mediaPreviewItem: {
  width: '30%',
  aspectRatio: 0.85,
  borderRadius: 12,
  overflow: 'hidden',
  position: 'relative',
  backgroundColor: '#EAF1EC',
},

previewImage: {
  width: '100%',
  height: '100%',
  resizeMode: 'cover',
},

videoPreview: {
  flex: 1,
  backgroundColor: '#253A2C',
  alignItems: 'center',
  justifyContent: 'center',
},

videoPreviewText: {
  color: COLORS.white,
  fontSize: 10,
  fontWeight: '800',
  marginTop: 5,
},

videoDuration: {
  color: COLORS.white,
  fontSize: 9,
  marginTop: 3,
},

removeMediaButton: {
  position: 'absolute',
  top: 6,
  right: 6,
  width: 25,
  height: 25,
  borderRadius: 13,
  backgroundColor: 'rgba(0,0,0,0.7)',
  alignItems: 'center',
  justifyContent: 'center',
},

mediaNumber: {
  position: 'absolute',
  bottom: 6,
  left: 6,
  backgroundColor: 'rgba(0,0,0,0.6)',
  paddingHorizontal: 7,
  paddingVertical: 3,
  borderRadius: 6,
},

mediaNumberText: {
  color: COLORS.white,
  fontSize: 9,
  fontWeight: '800',
},

});



