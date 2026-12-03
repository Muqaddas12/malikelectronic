import React, { useState } from 'react';
import { Image, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { mono, radius, size, space, weight } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { LOCAL_SHOP_IMAGES, ShopCategory } from '@/data/shopProducts';

const CATEGORY_ICONS: Record<
  Exclude<ShopCategory, 'all'>,
  React.ComponentProps<typeof FontAwesome>['name']
> = {
  mosfet: 'bolt',
  ic: 'microchip',
  relay: 'exchange',
  passive: 'sliders',
  module: 'cogs',
};

type Props = {
  uri?: string;
  imageKey?: string;
  partNumber: string;
  packageType?: string;
  category: Exclude<ShopCategory, 'all'>;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function ProductImage({
  uri,
  imageKey,
  partNumber,
  packageType,
  category,
  compact = false,
  style,
}: Props) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);

  const hasValidUri =
    typeof uri === 'string' &&
    (uri.startsWith('https://') || uri.startsWith('http://')) &&
    !failed;
  const localAsset = imageKey ? LOCAL_SHOP_IMAGES[imageKey] : undefined;

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: hasValidUri || localAsset ? '#FFFFFF' : colors.panelSunken,
          borderColor: colors.rule,
        },
        style,
      ]}
    >
      {hasValidUri ? (
        <Image
          source={{ uri }}
          style={styles.image}
          resizeMode="contain"
          onError={() => setFailed(true)}
          accessibilityLabel={partNumber}
        />
      ) : localAsset ? (
        <Image
          source={localAsset}
          style={styles.localImage}
          resizeMode="contain"
          accessibilityLabel={partNumber}
        />
      ) : (
        <View style={styles.fallback}>
          <View
            style={[
              styles.iconCircle,
              compact && styles.iconCircleCompact,
              {
                backgroundColor: colors.readoutSoft,
                borderColor: colors.rule,
              },
            ]}
          >
            <FontAwesome
              name={CATEGORY_ICONS[category] ?? 'microchip'}
              size={compact ? 18 : 26}
              color={colors.readout}
            />
          </View>

          <Text
            numberOfLines={1}
            style={[
              styles.partText,
              compact && styles.partTextCompact,
              { color: colors.text },
            ]}
          >
            {partNumber}
          </Text>

          {packageType ? (
            <View
              style={[
                styles.pkgPill,
                {
                  backgroundColor: colors.panel,
                  borderColor: colors.rule,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[styles.pkgText, { color: colors.textDim }]}
              >
                {packageType}
              </Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    aspectRatio: 1.25,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  localImage: {
    width: '88%',
    height: '88%',
  },

  fallback: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
    gap: space.xs + 2,
  },

  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconCircleCompact: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },

  partText: {
    fontFamily: mono,
    fontSize: size.small,
    fontWeight: weight.bold,
    textAlign: 'center',
  },

  partTextCompact: {
    fontSize: size.micro,
  },

  pkgPill: {
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },

  pkgText: {
    fontFamily: mono,
    fontSize: 10,
    fontWeight: weight.medium,
  },
});
