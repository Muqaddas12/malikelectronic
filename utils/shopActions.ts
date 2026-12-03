import { Alert, Linking, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { SHOP_CATALOG } from '@/data/shopProducts';

export async function openExternalWithFallback(
  url: string,
  fallbackText: string,
  isHindi: boolean,
) {
  try {
    await Linking.openURL(url);
  } catch {
    try {
      await Share.share({ message: fallbackText });
    } catch {
      try {
        await Clipboard.setStringAsync(fallbackText);
        Alert.alert(
          isHindi ? 'ऑर्डर कॉपी किया गया' : 'Copied to clipboard',
          isHindi
            ? 'आप इसे WhatsApp या Email पर पेस्ट करके भेज सकते हैं।'
            : 'You can paste and send it on WhatsApp or Email.',
        );
      } catch {
        Alert.alert(
          isHindi ? 'संपर्क जानकारी' : 'Shop Contact',
          `${SHOP_CATALOG.shop.phone}\n${SHOP_CATALOG.shop.email}`,
        );
      }
    }
  }
}

export async function callShop(isHindi: boolean) {
  const digits = SHOP_CATALOG.shop.phone.replace(/[^\d+]/g, '');
  await openExternalWithFallback(
    `tel:${digits}`,
    SHOP_CATALOG.shop.phone,
    isHindi,
  );
}
