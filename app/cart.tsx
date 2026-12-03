import React, { useMemo, useState } from 'react';
import {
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
  getShopProductById,
  SHOP_CATALOG,
  ShopProduct,
} from '@/data/shopProducts';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import { callShop, openExternalWithFallback } from '@/utils/shopActions';
import {
  addToCart,
  clearCart,
  removeFromCart,
  useShopCart,
} from '@/utils/shopCartStore';

type DetailedCartItem = {
  product: ShopProduct;
  quantity: number;
  lineTotal: number;
  lineSavings: number;
};

export default function CartScreen() {
  const { isHindi } = useLanguage();
  const { colors } = useTheme();
  const { safePush } = useSafeNavigate();
  const { items: cartItems, recentlyViewed } = useShopCart();

  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');

  const detailedCart = useMemo<DetailedCartItem[]>(() => {
    const list: DetailedCartItem[] = [];
    for (const entry of cartItems) {
      const product = getShopProductById(entry.productId);
      if (!product) continue;
      const lineTotal = product.priceInr * entry.quantity;
      const lineSavings =
        product.mrpInr && product.mrpInr > product.priceInr
          ? (product.mrpInr - product.priceInr) * entry.quantity
          : 0;
      list.push({ product, quantity: entry.quantity, lineTotal, lineSavings });
    }
    return list;
  }, [cartItems]);

  const summary = useMemo(() => {
    let totalCount = 0;
    let totalAmount = 0;
    let totalSavings = 0;
    for (const row of detailedCart) {
      totalCount += row.quantity;
      totalAmount += row.lineTotal;
      totalSavings += row.lineSavings;
    }
    return { totalCount, totalAmount, totalSavings };
  }, [detailedCart]);

  const recentProducts = useMemo(() => {
    return recentlyViewed
      .map((id) => getShopProductById(id))
      .filter((item): item is ShopProduct => !!item);
  }, [recentlyViewed]);

  const currency = SHOP_CATALOG.currencySymbol;

  const buildOrderMessage = () => {
    const lines = [
      `${SHOP_CATALOG.shop.name} — Component Order`,
      '-----------------------------------',
      ...detailedCart.map(
        ({ product, quantity, lineTotal }, idx) =>
          `${idx + 1}. ${product.partNumber} (${product.packageType}) × ${quantity} = ${
            product.priceInr > 0 ? `${currency}${lineTotal}` : 'Price on inquiry'
          }`,
      ),
      '-----------------------------------',
      `Total Items: ${summary.totalCount}`,
      `Estimated Subtotal: ${currency}${summary.totalAmount}`,
    ];
    if (customerName.trim()) lines.push(`Name: ${customerName.trim()}`);
    if (customerAddress.trim())
      lines.push(`Phone / Address: ${customerAddress.trim()}`);
    if (orderNote.trim()) lines.push(`Note: ${orderNote.trim()}`);
    return lines.join('\n');
  };

  const sendOrderWhatsApp = async () => {
    if (detailedCart.length === 0) return;
    const message = buildOrderMessage();
    await openExternalWithFallback(
      `https://wa.me/${SHOP_CATALOG.shop.whatsapp}?text=${encodeURIComponent(
        message,
      )}`,
      message,
      isHindi,
    );
  };

  const sendOrderEmail = async () => {
    if (detailedCart.length === 0) return;
    const message = buildOrderMessage();
    const subject = encodeURIComponent(
      `Component Order (${summary.totalCount} items) - MaliK Electronic`,
    );
    await openExternalWithFallback(
      `mailto:${SHOP_CATALOG.shop.email}?subject=${subject}&body=${encodeURIComponent(
        message,
      )}`,
      message,
      isHindi,
    );
  };

  const openProduct = (id: string) => {
    safePush({ pathname: '/shop/[id]', params: { id } });
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safe, { backgroundColor: colors.surface }]}
    >
      <AppHeader
        showBack
        showMenu
        showCart={false}
        title={isHindi ? 'शॉपिंग कार्ट' : 'Shopping Cart'}
        subtitle={
          summary.totalCount > 0
            ? isHindi
              ? `${summary.totalCount} आइटम · ${currency}${summary.totalAmount}`
              : `${summary.totalCount} items · ${currency}${summary.totalAmount}`
            : isHindi
              ? 'आपका कंपोनेंट कार्ट'
              : 'Your component cart'
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {detailedCart.length === 0 ? (
          <>
            <View
              style={[
                styles.emptyBox,
                {
                  backgroundColor: colors.panel,
                  borderColor: colors.rule,
                },
              ]}
            >
              <View
                style={[
                  styles.emptyIconCircle,
                  { backgroundColor: colors.signalSoft },
                ]}
              >
                <FontAwesome
                  name="shopping-cart"
                  size={34}
                  color={colors.signal}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {isHindi ? 'आपका कार्ट खाली है' : 'Your cart is empty'}
              </Text>
              <Text
                style={[
                  styles.emptyDesc,
                  {
                    color: colors.textDim,
                    lineHeight: lineFor('small', isHindi),
                  },
                ]}
              >
                {isHindi
                  ? 'ऑर्डर करने के लिए शॉप से MOSFETs, ICs, रिले या अन्य पार्ट्स जोड़ें।'
                  : 'Browse MOSFETs, ICs, relays & spares in the shop and add items to your cart.'}
              </Text>
              <Pressable
                onPress={() => safePush('/shop')}
                accessibilityRole="button"
                style={[styles.browseBtn, { backgroundColor: colors.signal }]}
              >
                <Text
                  style={[styles.browseBtnText, { color: colors.signalInk }]}
                >
                  {isHindi ? 'कंपोनेंट शॉप देखें' : 'Browse Components'}
                </Text>
              </Pressable>
            </View>

            {recentProducts.length > 0 && (
              <View style={styles.recentSection}>
                <Text style={[styles.sectionLabel, { color: colors.textFaint }]}>
                  {isHindi ? 'हाल ही में देखे गए' : 'RECENTLY VIEWED'}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.recentRow}
                >
                  {recentProducts.map((item) => (
                    <ShopProductCard
                      key={`cart-recent-${item.id}`}
                      product={item}
                      compact
                      onPress={() => openProduct(item.id)}
                    />
                  ))}
                </ScrollView>
              </View>
            )}
          </>
        ) : (
          <>
            <View
              style={[
                styles.cartListCard,
                {
                  backgroundColor: colors.panel,
                  borderColor: colors.rule,
                },
              ]}
            >
              {detailedCart.map(({ product, quantity, lineTotal }, idx) => (
                <View
                  key={product.id}
                  style={[
                    styles.cartRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.rule,
                    },
                  ]}
                >
                  <Pressable
                    onPress={() => openProduct(product.id)}
                    style={styles.thumbPressable}
                  >
                    <ProductImage
                      uri={product.thumbnail}
                      imageKey={product.imageKey}
                      partNumber={product.partNumber}
                      category={product.category}
                      compact
                      style={styles.thumbImage}
                    />
                  </Pressable>

                  <View style={styles.itemBody}>
                    <Pressable onPress={() => openProduct(product.id)}>
                      <Text
                        style={[styles.itemPart, { color: colors.readout }]}
                      >
                        {product.partNumber} · {product.packageType}
                      </Text>
                      <Text
                        numberOfLines={2}
                        style={[styles.itemName, { color: colors.text }]}
                      >
                        {isHindi ? product.nameHi : product.name}
                      </Text>
                    </Pressable>

                    <View style={styles.itemBottom}>
                      <Text style={[styles.itemTotal, { color: colors.readout }]}>
                        {product.priceInr > 0
                          ? `${currency}${lineTotal}`
                          : formatShopPrice(0, isHindi)}
                      </Text>

                      <View style={styles.controlsRow}>
                        <View
                          style={[
                            styles.stepper,
                            {
                              backgroundColor: colors.panelSunken,
                              borderColor: colors.rule,
                            },
                          ]}
                        >
                          <Pressable
                            onPress={() => {
                              void addToCart(product.id, -1);
                            }}
                            accessibilityLabel={`Decrease ${product.partNumber}`}
                            style={styles.stepperBtn}
                          >
                            <FontAwesome
                              name="minus"
                              size={11}
                              color={colors.text}
                            />
                          </Pressable>

                          <Text
                            style={[styles.stepperQty, { color: colors.text }]}
                          >
                            {quantity}
                          </Text>

                          <Pressable
                            onPress={() => {
                              void addToCart(product.id, 1);
                            }}
                            accessibilityLabel={`Increase ${product.partNumber}`}
                            style={styles.stepperBtn}
                          >
                            <FontAwesome
                              name="plus"
                              size={11}
                              color={colors.text}
                            />
                          </Pressable>
                        </View>

                        <Pressable
                          onPress={() => {
                            void removeFromCart(product.id);
                          }}
                          accessibilityLabel={`Remove ${product.partNumber}`}
                          hitSlop={8}
                          style={styles.removeBtn}
                        >
                          <FontAwesome
                            name="trash-o"
                            size={16}
                            color={colors.textFaint}
                          />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>

            {/* PRICE SUMMARY */}
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: colors.panel,
                  borderColor: colors.rule,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {isHindi ? 'ऑर्डर सारांश' : 'Order Summary'}
              </Text>

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.textDim }]}>
                  {isHindi
                    ? `आइटम (${summary.totalCount})`
                    : `Items (${summary.totalCount})`}
                </Text>
                <Text style={[styles.summaryVal, { color: colors.text }]}>
                  {currency}
                  {summary.totalAmount + summary.totalSavings}
                </Text>
              </View>

              {summary.totalSavings > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.verified }]}>
                    {isHindi ? 'कुल बचत' : 'Savings'}
                  </Text>
                  <Text style={[styles.summaryVal, { color: colors.verified }]}>
                    −{currency}
                    {summary.totalSavings}
                  </Text>
                </View>
              )}

              <View
                style={[styles.totalRow, { borderTopColor: colors.rule }]}
              >
                <Text style={[styles.totalLabel, { color: colors.text }]}>
                  {isHindi ? 'अनुमानित कुल' : 'Estimated Subtotal'}
                </Text>
                <Text style={[styles.totalVal, { color: colors.readout }]}>
                  {currency}
                  {summary.totalAmount}
                </Text>
              </View>
            </View>

            {/* BUYER INFO & CHECKOUT */}
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: colors.panel,
                  borderColor: colors.rule,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {isHindi ? 'ग्राहक विवरण (वैकल्पिक)' : 'Delivery Details (Optional)'}
              </Text>

              <TextInput
                value={customerName}
                onChangeText={setCustomerName}
                placeholder={
                  isHindi
                    ? 'आपका नाम / दुकान का नाम'
                    : 'Your name / workshop name'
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

              <TextInput
                value={customerAddress}
                onChangeText={setCustomerAddress}
                placeholder={
                  isHindi
                    ? 'फ़ोन नंबर या डिलीवरी पता'
                    : 'Phone number or delivery address'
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

              <TextInput
                value={orderNote}
                onChangeText={setOrderNote}
                placeholder={
                  isHindi ? 'कोई अतिरिक्त नोट...' : 'Order notes (optional)...'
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

              <Pressable
                onPress={() => {
                  void sendOrderWhatsApp();
                }}
                accessibilityRole="button"
                accessibilityLabel="Order via WhatsApp"
                style={({ pressed }) => [
                  styles.primaryOrderBtn,
                  {
                    backgroundColor: colors.signal,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <FontAwesome
                  name="whatsapp"
                  size={17}
                  color={colors.signalInk}
                />
                <Text
                  style={[
                    styles.primaryOrderBtnText,
                    { color: colors.signalInk },
                  ]}
                >
                  {isHindi ? 'WhatsApp पर ऑर्डर भेजें' : 'Order on WhatsApp'}
                </Text>
              </Pressable>

              <View style={styles.secondaryRow}>
                <Pressable
                  onPress={() => {
                    void sendOrderEmail();
                  }}
                  accessibilityRole="button"
                  style={[
                    styles.secondaryBtn,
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
                    style={[styles.secondaryBtnText, { color: colors.text }]}
                  >
                    {isHindi ? 'ईमेल ऑर्डर' : 'Email Order'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    void callShop(isHindi);
                  }}
                  accessibilityRole="button"
                  style={[
                    styles.secondaryBtn,
                    {
                      backgroundColor: colors.panelSunken,
                      borderColor: colors.rule,
                    },
                  ]}
                >
                  <FontAwesome name="phone" size={14} color={colors.signal} />
                  <Text
                    style={[styles.secondaryBtnText, { color: colors.text }]}
                  >
                    {isHindi ? 'कॉल करें' : 'Call Shop'}
                  </Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => {
                  void clearCart();
                }}
                accessibilityRole="button"
                style={styles.clearBtn}
              >
                <Text style={[styles.clearText, { color: colors.textFaint }]}>
                  {isHindi ? 'कार्ट खाली करें' : 'Clear Cart'}
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  content: {
    padding: layout.gutter,
    gap: space.lg,
    paddingBottom: space.xxxl,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },

  emptyBox: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.xxl,
    alignItems: 'center',
    gap: space.sm,
  },

  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },

  emptyTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  emptyDesc: {
    fontSize: size.small,
    textAlign: 'center',
  },

  browseBtn: {
    marginTop: space.sm,
    minHeight: layout.tap,
    paddingHorizontal: space.xl,
    borderRadius: radius.md,
    justifyContent: 'center',
  },

  browseBtnText: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  recentSection: {
    gap: space.sm,
  },

  sectionLabel: {
    fontSize: size.micro,
    fontWeight: weight.bold,
    letterSpacing: 0.6,
  },

  recentRow: {
    gap: space.sm,
  },

  cartListCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },

  cartRow: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.md,
  },

  thumbPressable: {
    width: 78,
  },

  thumbImage: {
    aspectRatio: 1,
  },

  itemBody: {
    flex: 1,
    justifyContent: 'space-between',
    gap: space.xs,
  },

  itemPart: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  itemName: {
    fontSize: size.small,
    fontWeight: weight.semi,
    marginTop: 2,
  },

  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    marginTop: space.xs,
  },

  itemTotal: {
    fontFamily: mono,
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },

  stepperBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepperQty: {
    fontFamily: mono,
    fontSize: size.small,
    fontWeight: weight.bold,
    minWidth: 24,
    textAlign: 'center',
  },

  removeBtn: {
    padding: space.xs,
  },

  summaryCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },

  sectionTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  summaryLabel: {
    fontSize: size.small,
  },

  summaryVal: {
    fontFamily: mono,
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingTop: space.sm,
    marginTop: space.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },

  totalLabel: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  totalVal: {
    fontFamily: mono,
    fontSize: size.title,
    fontWeight: weight.bold,
  },

  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    fontSize: size.small,
    minHeight: 42,
  },

  primaryOrderBtn: {
    minHeight: layout.tap + 4,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    marginTop: space.xs,
  },

  primaryOrderBtnText: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  secondaryRow: {
    flexDirection: 'row',
    gap: space.sm,
  },

  secondaryBtn: {
    flex: 1,
    minHeight: layout.tap,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs + 2,
  },

  secondaryBtnText: {
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  clearBtn: {
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  clearText: {
    fontSize: size.micro,
    fontWeight: weight.medium,
  },
});
