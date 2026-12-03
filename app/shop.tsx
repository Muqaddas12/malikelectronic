import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import AppHeader from '@/components/AppHeader';
import SearchBar from '@/components/SearchBar';
import ShopProductCard from '@/components/ShopProductCard';
import {
  layout,
  lineFor,
  mono,
  radius,
  size,
  space,
  weight,
} from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import {
  getShopProductById,
  SHOP_CATALOG,
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  ShopCategory,
  ShopProduct,
} from '@/data/shopProducts';
import { tr } from '@/data/translations';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import { openExternalWithFallback } from '@/utils/shopActions';
import { useShopCart } from '@/utils/shopCartStore';

export default function ShopScreen() {
  const { language, isHindi } = useLanguage();
  const { colors } = useTheme();
  const { safePush } = useSafeNavigate();
  const { recentlyViewed } = useShopCart();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ShopCategory>('all');
  const [requestVisible, setRequestVisible] = useState(false);

  const [reqPartName, setReqPartName] = useState('');
  const [reqQuantity, setReqQuantity] = useState('1');
  const [reqNotes, setReqNotes] = useState('');

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewed
      .map((id) => getShopProductById(id))
      .filter((item): item is ShopProduct => !!item);
  }, [recentlyViewed]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SHOP_PRODUCTS.filter((product) => {
      if (category !== 'all' && product.category !== category) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        product.partNumber,
        product.sku,
        product.name,
        product.nameHi,
        product.brand,
        product.packageType,
        product.compatibleWith.join(' '),
        product.description,
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [category, search]);

  const openProduct = (productId: string) => {
    safePush({
      pathname: '/shop/[id]',
      params: { id: productId },
    });
  };

  const sendCustomRequest = async (channel: 'whatsapp' | 'email') => {
    if (!reqPartName.trim()) {
      Alert.alert(
        isHindi ? 'पार्ट का नाम लिखें' : 'Enter part name',
        isHindi
          ? 'कृपया आवश्यक IC, MOSFET या कंपोनेंट नंबर दर्ज करें।'
          : 'Please enter the IC, MOSFET, or component part number you need.',
      );
      return;
    }

    const lines = [
      `${SHOP_CATALOG.shop.name} — Part Inquiry`,
      `Part / Component: ${reqPartName.trim()}`,
      `Quantity: ${reqQuantity.trim() || '1'}`,
    ];
    if (reqNotes.trim()) lines.push(`Details: ${reqNotes.trim()}`);
    const message = lines.join('\n');

    if (channel === 'whatsapp') {
      await openExternalWithFallback(
        `https://wa.me/${SHOP_CATALOG.shop.whatsapp}?text=${encodeURIComponent(
          message,
        )}`,
        message,
        isHindi,
      );
    } else {
      await openExternalWithFallback(
        `mailto:${SHOP_CATALOG.shop.email}?subject=${encodeURIComponent(
          `Part Inquiry: ${reqPartName.trim()}`,
        )}&body=${encodeURIComponent(message)}`,
        message,
        isHindi,
      );
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safe, { backgroundColor: colors.surface }]}
    >
      <AppHeader
        showBack={false}
        showMenu
        showCart
        title={tr(language, 'shop')}
        subtitle={tr(language, 'shopSubtitle')}
      />

      <FlatList
        data={filteredProducts}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => (
          <ShopProductCard
            product={item}
            onPress={() => openProduct(item.id)}
          />
        )}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {/* STORE BANNER */}
            <View
              style={[
                styles.shopBanner,
                {
                  backgroundColor: colors.panel,
                  borderColor: colors.rule,
                },
              ]}
            >
              <View style={styles.bannerCopy}>
                <Text style={[styles.bannerTitle, { color: colors.text }]}>
                  {isHindi
                    ? 'मालिक इलेक्ट्रॉनिक स्पेयर पार्ट्स'
                    : SHOP_CATALOG.shop.name}
                </Text>
                <Text
                  style={[
                    styles.bannerSub,
                    {
                      color: colors.textDim,
                      lineHeight: lineFor('micro', isHindi),
                    },
                  ]}
                >
                  {isHindi
                    ? 'विवरण, रेटिंग व कार्ट में जोड़ने के लिए किसी भी पार्ट पर टैप करें।'
                    : 'Tap any component to inspect specs, ratings & buy options.'}
                </Text>
              </View>

              <Pressable
                onPress={() => setRequestVisible(true)}
                accessibilityRole="button"
                accessibilityLabel={
                  isHindi ? 'पार्ट मांगें' : 'Request a part'
                }
                style={({ pressed }) => [
                  styles.requestBtn,
                  {
                    backgroundColor: colors.signalSoft,
                    borderColor: colors.signal,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={[styles.requestBtnText, { color: colors.signal }]}>
                  {isHindi ? '+ पार्ट पूछें' : '+ Request Part'}
                </Text>
              </Pressable>
            </View>

            <SearchBar
              value={search}
              onChangeText={setSearch}
              placeholder={
                isHindi
                  ? 'पार्ट नंबर, IC, MOSFET या ब्रांड खोजें...'
                  : 'Search part number, IC, MOSFET or brand...'
              }
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {SHOP_CATEGORIES.map((cat) => {
                const active = cat.id === category;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: active
                          ? colors.signal
                          : colors.panel,
                        borderColor: active ? colors.signal : colors.rule,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        {
                          color: active ? colors.signalInk : colors.textDim,
                        },
                      ]}
                    >
                      {isHindi ? cat.labelHi : cat.labelEn}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* RECENTLY VIEWED */}
            {recentlyViewedProducts.length > 0 && (
              <View style={styles.recentSection}>
                <Text style={[styles.sectionLabel, { color: colors.textFaint }]}>
                  {isHindi ? 'हाल ही में देखे गए' : 'RECENTLY VIEWED'}
                </Text>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.recentRow}
                >
                  {recentlyViewedProducts.map((item) => (
                    <ShopProductCard
                      key={`recent-${item.id}`}
                      product={item}
                      compact
                      onPress={() => openProduct(item.id)}
                    />
                  ))}
                </ScrollView>
              </View>
            )}

            <View style={styles.countRow}>
              <Text style={[styles.sectionLabel, { color: colors.textFaint }]}>
                {isHindi ? 'कंपोनेंट्स सूची' : 'COMPONENTS'}
              </Text>
              <Text style={[styles.resultCount, { color: colors.textFaint }]}>
                {filteredProducts.length}{' '}
                {isHindi ? 'आइटम' : 'items'}
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyBox,
              {
                backgroundColor: colors.panel,
                borderColor: colors.rule,
              },
            ]}
          >
            <FontAwesome name="search" size={28} color={colors.textFaint} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {isHindi ? 'कोई पार्ट नहीं मिला' : 'No matching components'}
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.textDim }]}>
              {isHindi
                ? 'अलग नाम खोजें या कस्टम पार्ट रिक्वेस्ट भेजें।'
                : 'Try another part number or send a custom part inquiry.'}
            </Text>
            <Pressable
              onPress={() => setRequestVisible(true)}
              accessibilityRole="button"
              style={[styles.emptyBtn, { backgroundColor: colors.signal }]}
            >
              <Text style={[styles.emptyBtnText, { color: colors.signalInk }]}>
                {isHindi ? 'कस्टम पार्ट पूछें' : 'Request Custom Part'}
              </Text>
            </Pressable>
          </View>
        }
      />

      {/* CUSTOM PART REQUEST MODAL */}
      <Modal
        visible={requestVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRequestVisible(false)}
      >
        <View style={[styles.modalScrim, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.dialogCard,
              {
                backgroundColor: colors.panel,
                borderColor: colors.rule,
              },
            ]}
          >
            <View style={styles.dialogHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {isHindi ? 'कस्टम पार्ट पूछताछ' : 'Request a Component'}
              </Text>
              <Pressable
                onPress={() => setRequestVisible(false)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={tr(language, 'close')}
              >
                <FontAwesome name="times" size={18} color={colors.textDim} />
              </Pressable>
            </View>

            <Text
              style={[
                styles.dialogDesc,
                {
                  color: colors.textDim,
                  lineHeight: lineFor('small', isHindi),
                },
              ]}
            >
              {isHindi
                ? 'यदि कोई IC, MOSFET, ट्रांसफार्मर या PCB सूची में नहीं है, तो पार्ट नंबर भेजकर उपलब्धता और कीमत पूछें।'
                : 'Need an IC, MOSFET, transformer or PCB not listed? Send the part number to check stock and price.'}
            </Text>

            <Text style={[styles.inputLabel, { color: colors.textDim }]}>
              {isHindi ? 'पार्ट नंबर / नाम *' : 'Part Number / Name *'}
            </Text>
            <TextInput
              value={reqPartName}
              onChangeText={setReqPartName}
              placeholder={
                isHindi
                  ? 'उदा. IR2110S, Luminous PCB...'
                  : 'e.g. IR2110S, Luminous PCB...'
              }
              placeholderTextColor={colors.textFaint}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.panelSunken,
                  borderColor: colors.rule,
                },
              ]}
            />

            <Text style={[styles.inputLabel, { color: colors.textDim }]}>
              {isHindi ? 'मात्रा (Quantity)' : 'Quantity'}
            </Text>
            <TextInput
              value={reqQuantity}
              onChangeText={setReqQuantity}
              keyboardType="numeric"
              placeholder="1"
              placeholderTextColor={colors.textFaint}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.panelSunken,
                  borderColor: colors.rule,
                },
              ]}
            />

            <Text style={[styles.inputLabel, { color: colors.textDim }]}>
              {isHindi ? 'विवरण / मॉडल (वैकल्पिक)' : 'Notes / Model (optional)'}
            </Text>
            <TextInput
              value={reqNotes}
              onChangeText={setReqNotes}
              placeholder={
                isHindi
                  ? 'पैकेज या इन्वर्टर मॉडल...'
                  : 'Package or inverter model...'
              }
              placeholderTextColor={colors.textFaint}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.panelSunken,
                  borderColor: colors.rule,
                },
              ]}
            />

            <View style={styles.requestActions}>
              <Pressable
                onPress={() => {
                  void sendCustomRequest('whatsapp');
                }}
                accessibilityRole="button"
                style={[styles.primaryOrderBtn, { backgroundColor: colors.signal }]}
              >
                <FontAwesome
                  name="whatsapp"
                  size={16}
                  color={colors.signalInk}
                />
                <Text
                  style={[
                    styles.primaryOrderBtnText,
                    { color: colors.signalInk },
                  ]}
                >
                  {isHindi ? 'WhatsApp पर पूछें' : 'Ask on WhatsApp'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  void sendCustomRequest('email');
                }}
                accessibilityRole="button"
                style={[
                  styles.secondaryOrderBtn,
                  {
                    backgroundColor: colors.panelSunken,
                    borderColor: colors.rule,
                  },
                ]}
              >
                <FontAwesome
                  name="envelope-o"
                  size={14}
                  color={colors.signal}
                />
                <Text
                  style={[styles.secondaryOrderText, { color: colors.text }]}
                >
                  {isHindi ? 'ईमेल से पूछें' : 'Ask via Email'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  listContent: {
    padding: layout.gutter,
    gap: space.md,
    paddingBottom: space.xxxl,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },

  listHeader: {
    gap: space.md,
  },

  gridRow: {
    gap: space.md,
  },

  shopBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },

  bannerCopy: {
    flex: 1,
    gap: 2,
  },

  bannerTitle: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  bannerSub: {
    fontSize: size.micro,
  },

  requestBtn: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 36,
    justifyContent: 'center',
  },

  requestBtnText: {
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  categoryRow: {
    gap: space.sm,
    paddingVertical: 2,
  },

  categoryChip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },

  categoryText: {
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  recentSection: {
    gap: space.sm,
  },

  recentRow: {
    gap: space.sm,
  },

  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionLabel: {
    fontSize: size.micro,
    fontWeight: weight.bold,
    letterSpacing: 0.6,
  },

  resultCount: {
    fontFamily: mono,
    fontSize: size.micro,
  },

  emptyBox: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.xxl,
    alignItems: 'center',
    gap: space.sm,
  },

  emptyTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  emptyDesc: {
    fontSize: size.small,
    textAlign: 'center',
  },

  emptyBtn: {
    marginTop: space.sm,
    paddingHorizontal: space.lg,
    minHeight: layout.tap,
    borderRadius: radius.md,
    justifyContent: 'center',
  },

  emptyBtnText: {
    fontSize: size.small,
    fontWeight: weight.bold,
  },

  modalScrim: {
    flex: 1,
    justifyContent: 'center',
    padding: space.lg,
  },

  dialogCard: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.xl,
    gap: space.xs,
  },

  dialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.xs,
  },

  modalTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  dialogDesc: {
    fontSize: size.small,
    marginBottom: space.xs,
  },

  inputLabel: {
    fontSize: size.micro,
    fontWeight: weight.medium,
    marginTop: space.xs,
  },

  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    fontSize: size.small,
    minHeight: 42,
  },

  requestActions: {
    gap: space.sm,
    marginTop: space.md,
  },

  primaryOrderBtn: {
    minHeight: layout.tap + 2,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
  },

  primaryOrderBtnText: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  secondaryOrderBtn: {
    minHeight: layout.tap,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs + 2,
  },

  secondaryOrderText: {
    fontSize: size.small,
    fontWeight: weight.semi,
  },
});
