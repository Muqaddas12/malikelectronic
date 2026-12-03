import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';

import appConfig from '@/app.json';
import versionInfo from '@/version.json';
import AppHeader from '@/components/AppHeader';
import { PrivacyDialog, SupportDialog } from '@/components/Sidebar';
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
import { useAppUpdate } from '@/context/UpdateContext';
import { IC_DATABASE } from '@/data/ics';
import { inverters } from '@/data/inverters';
import { tr } from '@/data/translations';
import { openPlayStore, PLAY_STORE_WEB_URL } from '@/utils/appUpdateService';

const SUPPORT_EMAIL = 'muqaddasmalik781@gmail.com';
const SUPPORT_PHONE_URI = 'tel:+919690960104';
const YOUTUBE_HANDLE = '@MalikElectronic32';
const YOUTUBE_URL = 'https://www.youtube.com/@MalikElectronic32';
const SUPPORTED_BRANDS = [
  'Luminous',
  'Microtek',
  'Su-Kam',
  'Livguard',
  'Exide Magic',
  'Eapro',
  'Livfast',
];

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const { isHindi } = useLanguage();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.panel,
          borderColor: colors.rule,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View
          style={[styles.iconBox, { backgroundColor: colors.readoutSoft }]}
        >
          <FontAwesome name={icon} size={14} color={colors.readout} />
        </View>

        <Text
          style={[
            styles.cardTitle,
            {
              color: colors.text,
              lineHeight: lineFor('sub', isHindi),
            },
          ]}
        >
          {title}
        </Text>
      </View>

      {children}
    </View>
  );
}

function ActionRow({
  icon,
  title,
  detail,
  rightText,
  onPress,
  disabled = false,
  isFirst = false,
}: {
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  title: string;
  detail: string;
  rightText?: string;
  onPress: () => void;
  disabled?: boolean;
  isFirst?: boolean;
}) {
  const { colors } = useTheme();
  const { isHindi } = useLanguage();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.actionRow,
        !isFirst && {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.rule,
        },
        {
          backgroundColor: pressed ? colors.panelRaised : 'transparent',
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      <View style={[styles.actionIcon, { backgroundColor: colors.signalSoft }]}>
        <FontAwesome name={icon} size={15} color={colors.signal} />
      </View>

      <View style={styles.actionCopy}>
        <Text
          style={[
            styles.actionTitle,
            {
              color: colors.text,
              lineHeight: lineFor('body', isHindi),
            },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.actionDetail,
            {
              color: colors.textDim,
              lineHeight: lineFor('micro', isHindi),
            },
          ]}
        >
          {detail}
        </Text>
      </View>

      {rightText ? (
        <Text style={[styles.actionRightText, { color: colors.readout }]}>
          {rightText}
        </Text>
      ) : null}

      <FontAwesome name="angle-right" size={18} color={colors.textFaint} />
    </Pressable>
  );
}

function TermsDialog({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { language, isHindi } = useLanguage();
  const { colors } = useTheme();

  const clauses = isHindi
    ? [
        'यह ऐप केवल शैक्षणिक और तकनीकी संदर्भ के लिए प्रदान किया गया है।',
        'इन्वर्टर और PCB पर काम करते समय हमेशा AC मेन्स और बैटरी अलग करें और कैपेसिटर डिस्चार्ज करें।',
        'किसी भी कंपोनेंट मान या IC पिनआउट का उपयोग करने से पहले बोर्ड रिवीजन और निर्माता डेटाशीट की पुष्टि करें।',
        'ऐप के सभी डायग्राम व कोड का कॉपीराइट और MIT लाइसेंस लागू होता है।',
      ]
    : [
        'This application is provided solely for educational and technical reference purposes.',
        'Always disconnect AC mains and battery supply and discharge high-voltage capacitors before servicing any inverter or PCB.',
        'Always verify the exact PCB revision and manufacturer datasheet before replacing components or probing pins.',
        'Software source is governed by the MIT License; schematic references remain for technician learning and repair guidance.',
      ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.modalScrim, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.modalCard,
            {
              backgroundColor: colors.panel,
              borderColor: colors.rule,
            },
          ]}
        >
          <Text style={[styles.modalTitle, { color: colors.text }]}>
            {isHindi ? 'नियम और शर्तें' : 'Terms & Conditions'}
          </Text>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.modalScroll}
          >
            <View
              style={[
                styles.modalList,
                {
                  backgroundColor: colors.panelSunken,
                  borderColor: colors.rule,
                },
              ]}
            >
              {clauses.map((clause, index) => (
                <Text
                  key={index}
                  style={[
                    styles.modalClause,
                    index > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.rule,
                    },
                    {
                      color: colors.textDim,
                      lineHeight: lineFor('small', isHindi),
                    },
                  ]}
                >
                  {clause}
                </Text>
              ))}
            </View>
          </ScrollView>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.modalButton,
              {
                backgroundColor: colors.signal,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={[styles.modalButtonText, { color: colors.signalInk }]}>
              {tr(language, 'close')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export default function AboutScreen() {
  const { language, isHindi } = useLanguage();
  const { colors } = useTheme();
  const { checkForUpdates, isChecking, updateInfo } = useAppUpdate();

  const [privacyVisible, setPrivacyVisible] = useState(false);
  const [supportVisible, setSupportVisible] = useState(false);
  const [termsVisible, setTermsVisible] = useState(false);

  const appVersion =
    (updateInfo?.currentVersion && updateInfo.currentVersion.trim()) ||
    Constants.expoConfig?.version ||
    appConfig.expo.version;
  const versionCode =
    updateInfo?.currentVersionCode ?? versionInfo.versionCode;
  const packageId = appConfig.expo.android.package;

  const catalogStats = useMemo(() => {
    const faultEntries = inverters.reduce(
      (sum, item) => sum + item.faults.length,
      0,
    );
    const verifiedIcs = IC_DATABASE.filter(
      (ic) => ic.verification === 'verified',
    ).length;

    return {
      models: inverters.length,
      faultEntries,
      totalIcs: IC_DATABASE.length,
      verifiedIcs,
    };
  }, []);

  const whatYouFind = isHindi
    ? [
        'PCB डायग्राम और सर्किट संदर्भ',
        'फॉल्ट निदान और ट्रबलशूटिंग गाइड',
        'IC पिनआउट और माइक्रोकंट्रोलर विवरण',
        'रेजिस्टेंस वैल्यू और बेंच कैलकुलेटर',
        'तकनीकी गाइड और PDF पिन चार्ट',
      ]
    : [
        'PCB diagrams and circuit references',
        'Fault diagnosis and troubleshooting',
        'IC pinouts and microcontroller details',
        'Resistor value calculator',
        'Technical guides and PDFs',
      ];

  const handleEmail = async () => {
    try {
      await Linking.openURL(`mailto:${SUPPORT_EMAIL}`);
    } catch {
      try {
        await Clipboard.setStringAsync(SUPPORT_EMAIL);
        Alert.alert(
          isHindi ? 'ईमेल कॉपी किया गया' : 'Email copied',
          SUPPORT_EMAIL,
        );
      } catch {
        Alert.alert(isHindi ? 'सपोर्ट ईमेल' : 'Support Email', SUPPORT_EMAIL);
      }
    }
  };

  const handleCall = async () => {
    const phoneDisplay = tr(language, 'phoneNum');
    try {
      await Linking.openURL(SUPPORT_PHONE_URI);
    } catch {
      try {
        await Clipboard.setStringAsync(phoneDisplay);
        Alert.alert(
          isHindi ? 'फ़ोन नंबर कॉपी किया गया' : 'Phone number copied',
          phoneDisplay,
        );
      } catch {
        Alert.alert(tr(language, 'phone'), phoneDisplay);
      }
    }
  };

  const handleShareApp = async () => {
    try {
      await Share.share({
        message: isHindi
          ? `MaliK Electronic — इन्वर्टर रिपेयर, सर्किट डायग्राम, IC पिनआउट और रेजिस्टेंस कैलकुलेटर ऐप:\n${PLAY_STORE_WEB_URL}`
          : `Check out MaliK Electronic — Inverter Repair & Technical Guide (circuit diagrams, IC pinouts & calculators):\n${PLAY_STORE_WEB_URL}`,
      });
    } catch {
      Alert.alert(
        isHindi ? 'शेयर नहीं खुल सका' : 'Could not share app',
        PLAY_STORE_WEB_URL,
      );
    }
  };

  const handleRateUs = async () => {
    try {
      await openPlayStore();
    } catch {
      Alert.alert(
        isHindi ? 'Play Store नहीं खुला' : 'Could not open Play Store',
        PLAY_STORE_WEB_URL,
      );
    }
  };

  const handleOpenYouTube = async () => {
    try {
      await Linking.openURL(YOUTUBE_URL);
    } catch {
      Alert.alert(
        isHindi ? 'YouTube नहीं खुला' : 'Could not open YouTube',
        YOUTUBE_URL,
      );
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safe, { backgroundColor: colors.surface }]}
    >
      <SupportDialog
        visible={supportVisible}
        onClose={() => setSupportVisible(false)}
      />
      <PrivacyDialog
        visible={privacyVisible}
        onClose={() => setPrivacyVisible(false)}
      />
      <TermsDialog
        visible={termsVisible}
        onClose={() => setTermsVisible(false)}
      />

      <AppHeader
        showBack
        showMenu
        title={tr(language, 'about')}
        subtitle={tr(language, 'aboutSubtitle')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HERO HEADER */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.panel,
              borderColor: colors.rule,
            },
          ]}
        >
          <View
            style={[
              styles.heroIconWrap,
              {
                borderColor: colors.rule,
              },
            ]}
          >
            <Image
              source={require('@/assets/images/app-icon.png')}
              style={styles.heroIcon}
              resizeMode="cover"
              accessibilityLabel="MaliK Electronic icon"
            />
          </View>

          <Text style={[styles.heroTitle, { color: colors.text }]}>
            {tr(language, 'appName')}
          </Text>

          <Text
            style={[
              styles.heroSubtitle,
              {
                color: colors.textDim,
                lineHeight: lineFor('small', isHindi),
              },
            ]}
          >
            {isHindi
              ? 'इन्वर्टर रिपेयर और तकनीकी गाइड'
              : 'Inverter Repair & Technical Guide'}
          </Text>

          <View
            style={[
              styles.versionPill,
              {
                backgroundColor: colors.readoutSoft,
                borderColor: colors.rule,
              },
            ]}
          >
            <Text style={[styles.versionPillText, { color: colors.readout }]}>
              {isHindi ? `संस्करण ${appVersion}` : `Version ${appVersion}`}
            </Text>
          </View>

          <View
            style={[
              styles.statsStrip,
              {
                backgroundColor: colors.panelSunken,
                borderColor: colors.rule,
              },
            ]}
          >
            <View style={styles.statCell}>
              <Text style={[styles.statVal, { color: colors.readout }]}>
                {catalogStats.models}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textDim }]}>
                {isHindi ? 'मॉडल' : 'Models'}
              </Text>
            </View>
            <View
              style={[
                styles.statCell,
                {
                  borderLeftWidth: StyleSheet.hairlineWidth,
                  borderLeftColor: colors.rule,
                },
              ]}
            >
              <Text style={[styles.statVal, { color: colors.readout }]}>
                {catalogStats.faultEntries}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textDim }]}>
                {isHindi ? 'फॉल्ट गाइड' : 'Fault Guides'}
              </Text>
            </View>
            <View
              style={[
                styles.statCell,
                {
                  borderLeftWidth: StyleSheet.hairlineWidth,
                  borderLeftColor: colors.rule,
                },
              ]}
            >
              <Text style={[styles.statVal, { color: colors.readout }]}>
                {catalogStats.verifiedIcs}/{catalogStats.totalIcs}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textDim }]}>
                {isHindi ? 'IC डेटाबेस' : 'IC Directory'}
              </Text>
            </View>
          </View>
        </View>

        {/* ABOUT THE APP */}
        <SectionCard
          title={isHindi ? 'ऐप के बारे में' : 'About the App'}
          icon="info-circle"
        >
          <Text
            style={[
              styles.bodyText,
              {
                color: colors.textDim,
                lineHeight: lineFor('body', isHindi),
              },
            ]}
          >
            {isHindi
              ? 'मालिक इलेक्ट्रॉनिक (MaliK Electronic) इन्वर्टर रिपेयर तकनीशियनों, इलेक्ट्रॉनिक्स इंजीनियरों और सीखने वालों के लिए बनाया गया एक शैक्षणिक और तकनीकी संदर्भ ऐप है। यह इन्वर्टर सर्किट डायग्राम, PCB संदर्भ, ट्रबलशूटिंग गाइड, कंपोनेंट जानकारी और रिपेयर संसाधनों की सुविधा प्रदान करता है।'
              : 'MaliK Electronic is an educational and technical reference app designed for inverter repair technicians, electronics engineers, and learners. It provides offline access to inverter circuit diagrams, PCB references, troubleshooting guides, component information, and repair resources.'}
          </Text>
        </SectionCard>

        {/* OUR MISSION */}
        <SectionCard
          title={isHindi ? 'हमारा उद्देश्य' : 'Our Mission'}
          icon="bullseye"
        >
          <Text
            style={[
              styles.bodyText,
              {
                color: colors.textDim,
                lineHeight: lineFor('body', isHindi),
              },
            ]}
          >
            {isHindi
              ? 'एक ही स्थान पर उपयोगी तकनीकी जानकारी और रिपेयर संदर्भ उपलब्ध कराकर इन्वर्टर ट्रबलशूटिंग को आसान बनाना।'
              : 'To make inverter troubleshooting easier by providing useful technical information and repair references in one place.'}
          </Text>
        </SectionCard>

        {/* WHAT YOU'LL FIND */}
        <SectionCard
          title={isHindi ? 'ऐप में आपको क्या मिलेगा' : "What You'll Find"}
          icon="list-ul"
        >
          <View style={styles.bulletList}>
            {whatYouFind.map((item) => (
              <View key={item} style={styles.bulletRow}>
                <View
                  style={[styles.bulletDot, { backgroundColor: colors.signal }]}
                />
                <Text
                  style={[
                    styles.bulletText,
                    {
                      color: colors.text,
                      lineHeight: lineFor('body', isHindi),
                    },
                  ]}
                >
                  {item}
                </Text>
              </View>
            ))}
          </View>
        </SectionCard>

        {/* SUPPORTED BRANDS */}
        <SectionCard
          title={isHindi ? 'समर्थित ब्रांड्स' : 'Supported Brands'}
          icon="bolt"
        >
          <View style={styles.brandChips}>
            {SUPPORTED_BRANDS.map((brand) => (
              <View
                key={brand}
                style={[
                  styles.brandChip,
                  {
                    backgroundColor: colors.panelSunken,
                    borderColor: colors.rule,
                  },
                ]}
              >
                <Text style={[styles.brandChipText, { color: colors.readout }]}>
                  {brand}
                </Text>
              </View>
            ))}
          </View>
          <Text
            style={[
              styles.captionText,
              {
                color: colors.textFaint,
                lineHeight: lineFor('micro', isHindi),
              },
            ]}
          >
            {isHindi
              ? 'ब्रांड और मॉडल कवरेज में लगातार नए सर्किट डायग्राम और गाइड जोड़े जा रहे हैं।'
              : 'Coverage spans popular Indian inverter brands with ongoing diagram and model additions.'}
          </Text>
        </SectionCard>

        {/* DEVELOPED BY */}
        <SectionCard
          title={isHindi ? 'डेवलपर / लेखक' : 'Developed By'}
          icon="user"
        >
          <Text style={[styles.highlightName, { color: colors.text }]}>
            {isHindi ? 'मालिक इलेक्ट्रॉनिक टीम' : 'MaliK Electronic Team'}
          </Text>
          <Text style={[styles.authorSub, { color: colors.readout }]}>
            {isHindi
              ? 'मुक़द्दस — मालिक इलेक्ट्रॉनिक रिपेयर और स्पेयर पार्ट्स'
              : 'Muqaddas — MaliK Electronic Repair & Spares'}
          </Text>
          <Text
            style={[
              styles.bodyText,
              {
                color: colors.textDim,
                lineHeight: lineFor('body', isHindi),
              },
            ]}
          >
            {isHindi
              ? 'तकनीशियनों और इलेक्ट्रॉनिक्स सीखने वालों को व्यावहारिक रिपेयर ज्ञान के साथ सहयोग करने के लिए बनाया गया।'
              : 'Created to support technicians and electronics learners with practical repair knowledge.'}
          </Text>
        </SectionCard>

        {/* CONTACT & SUPPORT */}
        <SectionCard
          title={isHindi ? 'संपर्क और सहायता' : 'Contact & Support'}
          icon="envelope-o"
        >
          <Pressable
            onPress={() => {
              void handleEmail();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Email ${SUPPORT_EMAIL}`}
            style={({ pressed }) => [
              styles.contactPill,
              {
                backgroundColor: pressed
                  ? colors.panelRaised
                  : colors.panelSunken,
                borderColor: colors.rule,
              },
            ]}
          >
            <FontAwesome name="envelope" size={14} color={colors.signal} />
            <Text
              selectable
              style={[styles.contactEmail, { color: colors.readout }]}
            >
              {SUPPORT_EMAIL}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              void handleCall();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Call ${tr(language, 'phoneNum')}`}
            style={({ pressed }) => [
              styles.contactPill,
              {
                backgroundColor: pressed
                  ? colors.panelRaised
                  : colors.panelSunken,
                borderColor: colors.rule,
              },
            ]}
          >
            <FontAwesome name="phone" size={15} color={colors.signal} />
            <Text
              selectable
              style={[styles.contactEmail, { color: colors.readout }]}
            >
              {tr(language, 'phoneNum')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSupportVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={tr(language, 'support')}
            style={({ pressed }) => [
              styles.inlineLinkButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.inlineLinkText, { color: colors.signal }]}>
              {isHindi
                ? 'फ़ोन, व्हाट्सएप और पता देखें ›'
                : 'View phone, WhatsApp & shop address ›'}
            </Text>
          </Pressable>
        </SectionCard>

        {/* ADDITIONAL LINKS & TOOLS */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textFaint }]}>
            {isHindi ? 'ऐप जानकारी और लिंक्स' : 'APP INFO & LINKS'}
          </Text>

          <View
            style={[
              styles.actionsCard,
              {
                backgroundColor: colors.panel,
                borderColor: colors.rule,
              },
            ]}
          >
            <ActionRow
              isFirst
              icon="refresh"
              title={isHindi ? 'ऐप वर्ज़न और अपडेट' : 'App Version'}
              detail={
                isChecking
                  ? isHindi
                    ? 'Google Play पर अपडेट जाँच हो रही है...'
                    : 'Checking Google Play for updates...'
                  : isHindi
                    ? `बिल्ड कोड ${versionCode} · अपडेट जाँचने के लिए टैप करें`
                    : `Build ${versionCode} (${packageId}) · Tap to check updates`
              }
              rightText={`v${appVersion}`}
              onPress={() => checkForUpdates(true)}
              disabled={isChecking}
            />

            <ActionRow
              icon="share-alt"
              title={isHindi ? 'ऐप शेयर करें' : 'Share App'}
              detail={
                isHindi
                  ? 'अन्य तकनीशियनों के साथ मालिक इलेक्ट्रॉनिक शेयर करें'
                  : 'Share MaliK Electronic with fellow technicians'
              }
              onPress={() => {
                void handleShareApp();
              }}
            />

            <ActionRow
              icon="star"
              title={isHindi ? 'हमें रेट करें' : 'Rate Us'}
              detail={
                isHindi
                  ? 'Google Play Store पर ऐप देखें और रेटिंग दें'
                  : 'Open the official Google Play Store listing'
              }
              onPress={() => {
                void handleRateUs();
              }}
            />

            <ActionRow
              icon="shield"
              title={tr(language, 'privacyPolicy')}
              detail={tr(language, 'privacyPolicySubtitle')}
              onPress={() => setPrivacyVisible(true)}
            />

            <ActionRow
              icon="youtube-play"
              title={isHindi ? 'YouTube चैनल' : 'YouTube Channel'}
              detail={
                isHindi
                  ? `इलेक्ट्रॉनिक रिपेयर ट्यूटोरियल देखें (${YOUTUBE_HANDLE})`
                  : `Watch MaliK Electronic repair tutorials (${YOUTUBE_HANDLE})`
              }
              rightText={YOUTUBE_HANDLE}
              onPress={() => {
                void handleOpenYouTube();
              }}
            />
          </View>
        </View>

        {/* IMPORTANT DISCLAIMER */}
        <View
          style={[
            styles.disclaimerCard,
            {
              backgroundColor: colors.signalSoft,
              borderColor: colors.signal,
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <FontAwesome
              name="exclamation-triangle"
              size={15}
              color={colors.signal}
            />
            <Text style={[styles.disclaimerTitle, { color: colors.text }]}>
              {isHindi ? 'महत्वपूर्ण अस्वीकरण' : 'Important Disclaimer'}
            </Text>
          </View>
          <Text
            style={[
              styles.bodyText,
              {
                color: colors.textDim,
                lineHeight: lineFor('body', isHindi),
              },
            ]}
          >
            {isHindi
              ? 'यह एप्लिकेशन केवल शैक्षणिक और तकनीकी संदर्भ के लिए है। इन्वर्टर और इलेक्ट्रॉनिक सर्किट पर काम करते समय हमेशा विद्युत सुरक्षा सावधानियों का पालन करें।'
              : 'This application is intended for educational and technical reference purposes. Always follow electrical safety precautions when working with inverters and electronic circuits.'}
          </Text>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={[styles.copyright, { color: colors.textDim }]}>
            © 2026 MaliK Electronic. All rights reserved.
          </Text>

          <View style={styles.footerLinks}>
            <Pressable
              onPress={() => setPrivacyVisible(true)}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={[styles.footerLinkText, { color: colors.signal }]}>
                {isHindi ? 'गोपनीयता नीति' : 'Privacy Policy'}
              </Text>
            </Pressable>

            <Text style={{ color: colors.textFaint }}>·</Text>

            <Pressable
              onPress={() => setTermsVisible(true)}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={[styles.footerLinkText, { color: colors.signal }]}>
                {isHindi ? 'नियम व शर्तें' : 'Terms & Conditions'}
              </Text>
            </Pressable>

            <Text style={{ color: colors.textFaint }}>·</Text>

            <Pressable
              onPress={() => setSupportVisible(true)}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={[styles.footerLinkText, { color: colors.signal }]}>
                {isHindi ? 'संपर्क करें' : 'Contact Us'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },

  content: {
    padding: layout.gutter,
    gap: space.lg,
    paddingBottom: space.xxxl,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },

  heroCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.xl,
    alignItems: 'center',
    gap: space.sm,
  },

  heroIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: space.xs,
  },

  heroIcon: {
    width: 88,
    height: 88,
  },

  heroTitle: {
    fontSize: size.title,
    fontWeight: weight.bold,
    letterSpacing: -0.3,
    textAlign: 'center',
  },

  heroSubtitle: {
    fontSize: size.small,
    fontWeight: weight.medium,
    textAlign: 'center',
  },

  versionPill: {
    marginTop: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },

  versionPillText: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
  },

  statsStrip: {
    width: '100%',
    marginTop: space.md,
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    overflow: 'hidden',
  },

  statCell: {
    flex: 1,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statVal: {
    fontFamily: mono,
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  statLabel: {
    fontSize: size.micro,
    marginTop: 2,
    textAlign: 'center',
  },

  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },

  iconBox: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
    flex: 1,
  },

  bodyText: {
    fontSize: size.body,
  },

  captionText: {
    fontSize: size.micro,
    marginTop: space.xs,
  },

  bulletList: {
    gap: space.sm,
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
    marginTop: 8,
  },

  bulletText: {
    fontSize: size.body,
    flex: 1,
  },

  brandChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.xs,
  },

  brandChip: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },

  brandChipText: {
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  highlightName: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },

  authorSub: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.semi,
  },

  contactPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },

  contactEmail: {
    fontFamily: mono,
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  inlineLinkButton: {
    minHeight: layout.tap - 8,
    justifyContent: 'center',
  },

  inlineLinkText: {
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  section: {
    gap: space.sm,
  },

  sectionLabel: {
    fontSize: size.micro,
    fontWeight: weight.bold,
    letterSpacing: 0.6,
  },

  actionsCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },

  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    minHeight: layout.tap + 12,
  },

  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionCopy: {
    flex: 1,
    gap: 2,
  },

  actionTitle: {
    fontSize: size.body,
    fontWeight: weight.semi,
  },

  actionDetail: {
    fontSize: size.micro,
  },

  actionRightText: {
    fontFamily: mono,
    fontSize: size.micro,
    fontWeight: weight.bold,
    marginRight: space.xs,
  },

  disclaimerCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },

  disclaimerTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  footer: {
    alignItems: 'center',
    gap: space.sm,
    paddingTop: space.sm,
  },

  copyright: {
    fontSize: size.micro,
    textAlign: 'center',
  },

  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },

  footerLinkText: {
    fontSize: size.small,
    fontWeight: weight.semi,
  },

  modalScrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },

  modalCard: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '80%',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.xl,
  },

  modalTitle: {
    fontSize: size.sub,
    fontWeight: weight.bold,
  },

  modalScroll: {
    marginVertical: space.md,
  },

  modalList: {
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },

  modalClause: {
    fontSize: size.small,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
  },

  modalButton: {
    minHeight: layout.tap,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalButtonText: {
    fontSize: size.body,
    fontWeight: weight.bold,
  },
});
