import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useLocalSearchParams } from 'expo-router';

import AppHeader from '@/components/AppHeader';
import ProductImage from '@/components/ProductImage';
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
  formatShopPrice,
  getDiscountPercent,
  getShopProductById,
  getSimilarShopProducts,
  SHOP_CATALOG,
  ShopProduct,
} from '@/data/shopProducts';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import {
  addToCart,
  recordRecentlyViewed,
  useShopCart,
} from '@/utils/shopCartStore';

export default function ShopProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isHindi } = useLanguage();
  const { colors } = useTheme();
  const { safePush } = useSafeNavigate();
  const { items: cartItems, recentlyViewed } = useShopCart();

  const product = useMemo(() => getShopProductById(id), [id]);
  const [selectedQty, setSelectedQty] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedQty(product.minOrderQty || 1);
      setActiveImageIdx(0);
      void recordRecentlyViewed(product.id);
    }
  }, [product]);

  const inCartQty = useMemo(() => {
    if (!product) return 0;
    return cartItems.find((entry) => entry.productId === product.id)?.quantity ?? 0;
  }, [cartItems, product]);

  const similarProducts = useMemo(() => {
    if (!product) return [];
    return getSimilarShopProducts(product, 6);
  }, [product]);

  const recentProducts = useMemo(() => {
    return recentlyViewed
      .filter((recentId) => recentId !== id)
      .map((recentId) => getShopProductById(recentId))
      .filter((item): item is ShopProduct => !!item);
  }, [id, recentlyViewed]);

  if (!product) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.safe, { backgroundColor: colors.surface }]}
      >
        <AppHeader showBack showMenu showCart />
        <View style={styles.notFound}>
          <Text style={[styles.notFoundTitle, { color: colors.text }]}>
            {isHindi ? 'कंपोनेंट नहीं मिला' : 'Component not found'}
          </Text>
          <Pressable
            onPress={() => safePush('/shop')}
            accessibilityRole="button"
            style={[styles.primaryBtn, { backgroundColor: colors.signal }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.signalInk }]}>
              {isHindi ? 'शॉप पर वापस जाएं' : 'Back to Shop'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const currency = SHOP_CATALOG.currencySymbol;
  const discount = getDiscountPercent(product);
  const galleryImages =
    product.images.length > 0
      ? product.images
      : product.thumbnail
        ? [product.thumbnail]
        : [''];
  const activeUri = galleryImages[activeImageIdx] ?? galleryImages[0] ?? '';

  const highlights = isHindi ? product.highlightsHi : product.highlights;
  const specEntries = Object.entries(product.specs);

  const handleAddToCart = async () => {
    if (!product.inStock) return;
    await addToCart(product.id, selectedQty);
    Alert.alert(
      isHindi ? 'कार्ट में जोड़ा गया' : 'Added to Cart',
      isHindi
        ? `${product.partNumber} (${selectedQty}) आपके कार्ट में जुड़ गया है।`
        : `${product.partNumber} × ${selectedQty} added to your cart.`,
    );
  };

  const handleBuyNow = async () => {
    if (!product.inStock) return;
    await addToCart(product.id, selectedQty);
    safePush('/cart');
  };

  const openOtherProduct = (targetId: string) => {
    safePush({
      pathname: '/shop/[id]',
      params: { id: targetId },
    });
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safe, { backgroundColor: colors.surface }]}
    >
      <AppHeader
        showBack
        showMenu
        showCart
        title={product.partNumber}
        subtitle={`${product.brand} · ${product.packageType}`}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* GALLERY / HERO IMAGE */}
        <View
          style={[
            styles.galleryCard,
            {
              backgroundColor: colors.panel,
              borderColor: colors.rule,
            },
          ]}
        >
          <ProductImage
            uri={activeUri}
            imageKey={product.imageKey}
            partNumber={product.partNumber}
            packageType={product.packageType}
            category={product.category}
            style={styles.heroImage}
          />

          {galleryImages.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbRow}
            >
              {galleryImages.map((uri, idx) => (
                <Pressable
                  key={`${uri}-${idx}`}
                  onPress={() => setActiveImageIdx(idx)}
                  style={[
                    styles.thumbWrap,
                    {
                      borderColor:
                        idx === activeImageIdx ? colors.signal : colors.rule,
                    },
                  ]}
                >
                  <ProductImage
                    uri={uri}
                    imageKey={product.imageKey}
                    partNumber={product.partNumber}
                    category={product.category}
                    compact
                  />
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>

        {/* PRODUCT TITLE, RATING & PRICE */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.panel,
              borderColor: colors.rule,
            },
          ]}
        >
          <View style={styles.metaTopRow}>
            <Text style={[styles.brandText, { color: colors.readout }]}>
              {product.brand}
            </Text>

            <View
              style={[
                styles.stockPill,
                {
                  backgroundColor: product.inStock
                    ? colors.verifiedSoft
                    : colors.signalSoft,
                },
              ]}
            >
              <Text
                style={[
                  styles.stockPillText,
                  { color: product.inStock ? colors.verified : colors.signal },
                ]}
              >
                {product.inStock
                  ? isHindi
                    ? `स्टॉक में (${product.stockQty})`
                    : `In Stock (${product.stockQty})`
                  : isHindi
                    ? 'स्टॉक समाप्त'
                    : 'Out of Stock'}
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                lineHeight: lineFor('title', isHindi),
              },
            ]}
          >
            {isHindi ? product.nameHi : product.name}
          </Text>

          {product.rating ? (
            <View style={styles.ratingRow}>
              <View
                style={[
                  styles.ratingBadge,
                  { backgroundColor: colors.signalSoft },
                ]}
              >
                <FontAwesome name="star" size={12} color={colors.signal} />
                <Text style={[styles.ratingVal, { color: colors.signal }]}>
                  {product.rating.toFixed(1)}
                </Text>
              </View>
              {typeof product.reviewCount === 'number' ? (
                <Text style={[styles.reviewText, { color: colors.textDim }]}>
                  {isHindi
                    ? `${product.reviewCount} रेटिंग्स`
                    : `${product.reviewCount} verified ratings`}
                </Text>
              ) : null}
            </View>
          ) : null}

          <View style={[styles.pricePanel, { borderTopColor: colors.rule }]}>
            <View style={styles.priceLine}>
              <Text style={[styles.price, { color: colors.readout }]}>
                {formatShopPrice(product.priceInr, isHindi)}
              </Text>

              {product.mrpInr ? (
                <Text style={[styles.mrp, { color: colors.textFaint }]}>
                  {currency}
                  {product.mrpInr}
                </Text>
              ) : null}

              {discount ? (
                <View
                  style={[
                    styles.discountPill,
                    { backgroundColor: colors.verifiedSoft },
                  ]}
                >
                  <Text
                    style={[styles.discountText, { color: colors.verified }]}
                  >
                    {discount}% OFF
                  </Text>
                </View>
              ) : null}
            </View>

            <Text style={[styles.unitText, { color: colors.textDim }]}>
              {isHindi ? product.unitHi : product.unit} · {product.packageType}
            </Text>
          </View>

          {/* QUANTITY & ADD TO CART */}
          <View style={styles.buyControls}>
            <View style={styles.qtyRow}>
              <Text style={[styles.qtyLabel, { color: colors.textDim }]}>
                {isHindi ? 'मात्रा चुनें:' : 'Quantity:'}
              </Text>

              <View
                style={[
                  styles.stepper,
                  {
                    backgroundColor: colors.panelSunken,
                    borderColor: colors.ruleStrong,
                  },
                ]}
              >
                <Pressable
                  onPress={() =>
                    setSelectedQty((q) =>
                      Math.max(product.minOrderQty || 1, q - 1),
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                  style={styles.stepperBtn}
                >
                  <FontAwesome name="minus" size={12} color={colors.text} />
                </Pressable>

                <Text style={[styles.stepperVal, { color: colors.text }]}>
                  {selectedQty}
                </Text>

                <Pressable
                  onPress={() => setSelectedQty((q) => Math.min(999, q + 1))}
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                  style={styles.stepperBtn}
                >
                  <FontAwesome name="plus" size={12} color={colors.text} />
                </Pressable>
              </View>

              {inCartQty > 0 && (
                <Text style={[styles.inCartNote, { color: colors.verified }]}>
                  {isHindi
                    ? `कार्ट में: ${inCartQty}`
                    : `In cart: ${inCartQty}`}
                </Text>
              )}
            </View>

            <View style={styles.ctaRow}>
              <Pressable
                disabled={!product.inStock}
                onPress={() => {
                  void handleAddToCart();
                }}
                accessibilityRole="button"
                accessibilityLabel="Add to Cart"
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  {
                    borderColor: product.inStock ? colors.signal : colors.rule,
                    backgroundColor: pressed
                      ? colors.panelRaised
                      : colors.panelSunken,
                    opacity: product.inStock ? 1 : 0.5,
                  },
                ]}
              >
                <FontAwesome
                  name="cart-plus"
                  size={16}
                  color={product.inStock ? colors.signal : colors.textFaint}
                />
                <Text
                  style={[
                    styles.secondaryBtnText,
                    { color: product.inStock ? colors.signal : colors.textFaint },
                  ]}
                >
                  {isHindi ? 'कार्ट में जोड़ें' : 'Add to Cart'}
                </Text>
              </Pressable>

              <Pressable
                disabled={!product.inStock}
                onPress={() => {
                  void handleBuyNow();
                }}
                accessibilityRole="button"
                accessibilityLabel="Buy Now"
                style={({ pressed }) => [
                  styles.primaryBtn,
                  {
                    backgroundColor: product.inStock
                      ? colors.signal
                      : colors.panelSunken,
                    opacity: pressed ? 0.85 : product.inStock ? 1 : 0.5,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.primaryBtnText,
                    {
                      color: product.inStock
                        ? colors.signalInk
                        : colors.textFaint,
                    },
                  ]}
                >
                  {isHindi ? 'अभी खरीदें' : 'Buy Now'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* HIGHLIGHTS & DESCRIPTION */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.panel,
              borderColor: colors.rule,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {isHindi ? 'मुख्य विशेषताएँ और विवरण' : 'Highlights & Description'}
          </Text>

          <Text
            style={[
              styles.description,
              {
                color: colors.textDim,
                lineHeight: lineFor('body', isHindi),
              },
            ]}
          >
            {isHindi ? product.descriptionHi : product.description}
          </Text>

          {highlights.length > 0 && (
            <View style={styles.bulletList}>
              {highlights.map((line) => (
                <View key={line} style={styles.bulletRow}>
                  <View
                    style={[styles.bulletDot, { backgroundColor: colors.signal }]}
                  />
                  <Text
                    style={[
                      styles.bulletText,
                      {
                        color: colors.text,
                        lineHeight: lineFor('small', isHindi),
                      },
                    ]}
                  >
                    {line}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* SPECIFICATIONS TABLE */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.panel,
              borderColor: colors.rule,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {isHindi ? 'तकनीकी विवरण' : 'Technical Specifications'}
          </Text>

          <View
            style={[
              styles.specTable,
              {
                backgroundColor: colors.panelSunken,
                borderColor: colors.rule,
              },
            ]}
          >
            <View style={styles.specRow}>
              <Text style={[styles.specKey, { color: colors.textDim }]}>
                SKU
              </Text>
              <Text style={[styles.specVal, { color: colors.readout }]}>
                {product.sku}
              </Text>
            </View>

            {specEntries.map(([key, val]) => (
              <View
                key={key}
                style={[
                  styles.specRow,
                  {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.rule,
                  },
                ]}
              >
                <Text style={[styles.specKey, { color: colors.textDim }]}>
                  {key}
                </Text>
                <Text style={[styles.specVal, { color: colors.text }]}>
                  {val}
                </Text>
              </View>
            ))}
          </View>

          {product.compatibleWith.length > 0 && (
            <View style={styles.compatSection}>
              <Text style={[styles.compatLabel, { color: colors.textFaint }]}>
                {isHindi ? 'उपयुक्त मॉडल / उपयोग' : 'COMPATIBLE WITH'}
              </Text>
              <View style={styles.compatChips}>
                {product.compatibleWith.map((item) => (
                  <View
                    key={item}
                    style={[
                      styles.compatChip,
                      {
                        backgroundColor: colors.panelSunken,
                        borderColor: colors.rule,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.compatChipText, { color: colors.textDim }]}
                    >
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* SIMILAR CATEGORY */}
        {similarProducts.length > 0 && (
          <View style={styles.carouselSection}>
            <Text style={[styles.carouselLabel, { color: colors.textFaint }]}>
              {isHindi ? 'समान श्रेणी के कंपोनेंट्स' : 'SIMILAR CATEGORY'}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselRow}
            >
              {similarProducts.map((item) => (
                <ShopProductCard
                  key={`similar-${item.id}`}
                  product={item}
                  compact
                  onPress={() => openOtherProduct(item.id)}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* RECENTLY VIEWED */}
        {recentProducts.length > 0 && (
          <View style={styles.carouselSection}>
            <Text style={[styles.carouselLabel, { color: colors.textFaint }]}>
              {isHindi ? 'हाल ही में देखे गए' : 'RECENTLY VIEWED'}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselRow}
            >
              {recentProducts.map((item) => (
                <ShopProductCard
                  key={`recent-${item.id}`}
                  product={item}
                  compact
                  onPress={() => openOtherProduct(item.id)}
                />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: space.md,
  },

  notFoundTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  content: {
    padding: layout.gutter,
    gap: space.lg,
    paddingBottom: space.xxxl,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },

  galleryCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
  },

  heroImage: {
    aspectRatio: 1.45,
  },

  thumbRow: {
    gap: space.sm,
  },

  thumbWrap: {
    width: 64,
    borderRadius: radius.md,
    borderWidth: 1.5,
    overflow: 'hidden',
  },

  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },

  metaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },

  brandText: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  stockPill: {
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },

  stockPillText: {
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  title: {
    fontSize: size.title,
    fontWeight: weight.bold,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },

  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },

  ratingVal: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  reviewText: {
    fontSize: size.micro,
  },

  pricePanel: {
    marginTop: space.xs,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },

  priceLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.sm,
    flexWrap: 'wrap',
  },

  price: {
    fontFamily: mono,
    fontSize: size.display,
    fontWeight: weight.bold,
  },

  mrp: {
    fontFamily: mono,
    fontSize: size.body,
    textDecorationLine: 'line-through',
  },

  discountPill: {
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },

  discountText: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  unitText: {
    fontSize: size.small,
  },

  buyControls: {
    marginTop: space.sm,
    gap: space.md,
  },

  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    flexWrap: 'wrap',
  },

  qtyLabel: {
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },

  stepperBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepperVal: {
    fontFamily: mono,
    fontSize: size.body,
    fontWeight: weight.bold,
    minWidth: 32,
    textAlign: 'center',
  },

  inCartNote: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  ctaRow: {
    flexDirection: 'row',
    gap: space.sm,
  },

  secondaryBtn: {
    flex: 1,
    minHeight: layout.tap + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
  },

  secondaryBtnText: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  primaryBtn: {
    flex: 1,
    minHeight: layout.tap + 4,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },

  primaryBtnText: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  sectionTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  description: {
    fontSize: size.body,
  },

  bulletList: {
    gap: space.xs + 2,
    marginTop: space.xs,
  },

  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },

  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },

  bulletText: {
    fontSize: size.small,
    flex: 1,
  },

  specTable: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    overflow: 'hidden',
  },

  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
  },

  specKey: {
    fontSize: size.small,
    flex: 1,
  },

  specVal: {
    fontFamily: mono,
    fontSize: size.small,
    fontWeight: weight.semi,
    textAlign: 'right',
    flex: 1,
  },

  compatSection: {
    marginTop: space.xs,
    gap: space.xs + 2,
  },

  compatLabel: {
    fontSize: size.micro,
    fontWeight: weight.bold,
    letterSpacing: 0.6,
  },

  compatChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.xs + 2,
  },

  compatChip: {
    paddingHorizontal: space.sm + 2,
    paddingVertical: space.xs,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },

  compatChipText: {
    fontSize: size.micro,
  },

  carouselSection: {
    gap: space.sm,
  },

  carouselLabel: {
    fontSize: size.micro,
    fontWeight: weight.bold,
    letterSpacing: 0.6,
  },

  carouselRow: {
    gap: space.sm,
  },
});
