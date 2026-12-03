import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import ProductImage from '@/components/ProductImage';
import {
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
  SHOP_CATALOG,
  ShopProduct,
} from '@/data/shopProducts';

type Props = {
  product: ShopProduct;
  onPress: () => void;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function ShopProductCard({
  product,
  onPress,
  compact = false,
  style,
}: Props) {
  const { colors } = useTheme();
  const { isHindi } = useLanguage();
  const discount = getDiscountPercent(product);
  const currency = SHOP_CATALOG.currencySymbol;
  const priceLabel = formatShopPrice(product.priceInr, isHindi);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${priceLabel}`}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        {
          backgroundColor: pressed ? colors.panelRaised : colors.panel,
          borderColor: pressed ? colors.ruleStrong : colors.rule,
        },
        style,
      ]}
    >
      <View style={styles.mediaWrap}>
        <ProductImage
          uri={product.thumbnail}
          imageKey={product.imageKey}
          partNumber={product.partNumber}
          packageType={product.packageType}
          category={product.category}
          compact={compact}
        />

        {discount ? (
          <View style={[styles.badgeLeft, { backgroundColor: colors.signal }]}>
            <Text style={[styles.badgeText, { color: colors.signalInk }]}>
              {discount}% OFF
            </Text>
          </View>
        ) : null}

        {!product.inStock ? (
          <View
            style={[
              styles.badgeRight,
              { backgroundColor: colors.severity.critical },
            ]}
          >
            <Text style={[styles.badgeText, { color: '#FFFFFF' }]}>
              {isHindi ? 'स्टॉक नहीं' : 'Out'}
            </Text>
          </View>
        ) : null}
      </View>

      <Text
        numberOfLines={2}
        style={[
          styles.name,
          compact && styles.nameCompact,
          {
            color: colors.text,
            lineHeight: lineFor('small', isHindi),
          },
        ]}
      >
        {isHindi ? product.nameHi : product.name}
      </Text>

      {product.rating ? (
        <View style={styles.ratingRow}>
          <FontAwesome name="star" size={11} color={colors.signal} />
          <Text style={[styles.ratingText, { color: colors.text }]}>
            {product.rating.toFixed(1)}
          </Text>
          {typeof product.reviewCount === 'number' ? (
            <Text style={[styles.reviewCount, { color: colors.textFaint }]}>
              ({product.reviewCount})
            </Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.priceRow}>
        <Text
          style={[
            styles.price,
            product.priceInr <= 0 && styles.askPrice,
            { color: colors.readout },
          ]}
        >
          {priceLabel}
        </Text>

        {product.mrpInr ? (
          <Text style={[styles.mrp, { color: colors.textFaint }]}>
            {currency}
            {product.mrpInr}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.sm + 2,
    gap: space.xs + 2,
  },

  cardCompact: {
    flex: 0,
    width: 152,
  },

  mediaWrap: {
    position: 'relative',
  },

  badgeLeft: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },

  badgeRight: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: weight.bold,
  },

  name: {
    fontSize: size.small,
    fontWeight: weight.semi,
    minHeight: 38,
  },

  nameCompact: {
    fontSize: size.micro + 1,
    minHeight: 34,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  ratingText: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  reviewCount: {
    fontFamily: mono,
    fontSize: size.micro,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.xs + 2,
    marginTop: 2,
  },

  price: {
    fontFamily: mono,
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  askPrice: {
    fontSize: size.small,
  },

  mrp: {
    fontFamily: mono,
    fontSize: size.micro,
    textDecorationLine: 'line-through',
  },
});
