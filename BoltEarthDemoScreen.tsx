/**
 * Mirrors the BoltEarth native SDK demo (`ViewController`): credentials, locale,
 * theme hex, typography hints, Initialize + flows, and credential persistence (AsyncStorage).
 */

import React, {useEffect, useState, useCallback, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  Platform,
  Modal,
  KeyboardAvoidingView,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SafeAreaView} from 'react-native-safe-area-context';
import BoltEarthSDK from '@boltearth/react-native-sdk';

const STORAGE_LAST_CLIENT = 'BoltEarthSDKDemo.lastClientID';
const STORAGE_CREDS_JSON = 'BoltEarthSDKDemo.credentialsByClientID';

type DemoCredentialEntry = {sdkToken: string};

const DEMO_ROBOTO = {
  /** PostScript-style names for bundled Roboto (UIAppFonts + ios/SampleFont sources). */
  regular: 'Roboto-Regular',
  bold: 'Roboto-Bold',
  semiBold: 'Roboto-SemiBold',
} as const;

// Paste your registered sdk token here
const DEMO_DEFAULT_SDK_TOKEN = 'paste_your_registered_sdk_token_here_staging';

const DEMO_LOCALIZATION = [
  {code: 'en', displayName: 'English'},
  {code: 'hi', displayName: 'Hindi'},
  {code: 'ta', displayName: 'Tamil'},
  {code: 'kn', displayName: 'Kannada'},
  {code: 'mr', displayName: 'Marathi'},
  {code: 'te', displayName: 'Telugu'},
] as const;

const THEME_SWATCHES = [
  {id: 'red', hex: '#FF3B30', color: '#FF3B30'},
  {id: 'yellow', hex: '#FFCC00', color: '#FFCC00'},
  {id: 'orange', hex: '#FF9500', color: '#FF9500'},
  {id: 'blue', hex: '#00AAFF', color: '#00AAFF'},
] as const;

const FONT_SLOTS = [
  {
    slot: 'regular' as const,
    title: 'Regular — paragraphs & secondary text',
    param: 'sdkRegularFontName',
    postScript: DEMO_ROBOTO.regular,
    fallbackWeight: '400' as const,
  },
  {
    slot: 'semiBold' as const,
    title: 'Semi-bold — subheads & emphasis',
    param: 'sdkSemiBoldFontName',
    postScript: DEMO_ROBOTO.semiBold,
    fallbackWeight: '600' as const,
  },
  {
    slot: 'bold' as const,
    title: 'Bold — headlines & emphasis',
    param: 'sdkBoldFontName',
    postScript: DEMO_ROBOTO.bold,
    fallbackWeight: '700' as const,
  },
];

async function loadCredentialMap(): Promise<Record<string, DemoCredentialEntry>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_CREDS_JSON);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as Record<string, DemoCredentialEntry>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function saveCredentialMap(
  map: Record<string, DemoCredentialEntry>,
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_CREDS_JSON, JSON.stringify(map));
}

function formatNativeError(e: unknown): string {
  if (e && typeof e === 'object') {
    const o = e as {message?: string; userInfo?: {NSLocalizedDescription?: string}};
    const m = o.message ?? o.userInfo?.NSLocalizedDescription;
    if (typeof m === 'string' && m.length > 0) {
      return m;
    }
  }
  return String(e);
}

export default function BoltEarthDemoScreen() {
  const {width} = useWindowDimensions();
  const [clientID, setClientID] = useState('');
  const [sdkToken, setSdkToken] = useState(DEMO_DEFAULT_SDK_TOKEN);
  const [selectedLocale, setSelectedLocale] = useState<
    (typeof DEMO_LOCALIZATION)[number]
  >(DEMO_LOCALIZATION[0]);
  const [selectedThemeHex, setSelectedThemeHex] = useState<string>(
    THEME_SWATCHES[3].hex,
  );
  const [selectedSwatchId, setSelectedSwatchId] = useState<
    (typeof THEME_SWATCHES)[number]['id']
  >('blue');
  const [isSDKInitialized, setIsSDKInitialized] = useState(false);
  const initRef = useRef(false);
  const [showFlowButtons, setShowFlowButtons] = useState(false);
  const [langPickerOpen, setLangPickerOpen] = useState(false);
  const [statusLine, setStatusLine] = useState<string | null>(null);

  const hydrateFieldsForClient = useCallback(async (trimmedClient: string) => {
    const map = await loadCredentialMap();
    if (trimmedClient && map[trimmedClient]) {
      setSdkToken(map[trimmedClient].sdkToken);
    } else {
      setSdkToken(DEMO_DEFAULT_SDK_TOKEN);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const last = (await AsyncStorage.getItem(STORAGE_LAST_CLIENT))
        ?.trim()
        .replace(/\s+/g, ' ');
      if (cancelled || !last) {
        return;
      }
      setClientID(last);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const key = clientID.trim();
    void hydrateFieldsForClient(key);
  }, [clientID, hydrateFieldsForClient]);

  useEffect(() => {
    initRef.current = isSDKInitialized;
  }, [isSDKInitialized]);

  const performInitialize = useCallback(async () => {
    if (Platform.OS !== 'ios') {
      return;
    }
    const cid = clientID.trim();
    const token = sdkToken.trim();
    // staging: 'staging'
    // production: 'production'
    await BoltEarthSDK.initializeWithOptions({
      clientID: cid,
      sdkToken: token,
      environment: 'staging',
      language: selectedLocale.code,
      sdkRegularFontName: DEMO_ROBOTO.regular,
      sdkBoldFontName: DEMO_ROBOTO.bold,
      sdkSemiBoldFontName: DEMO_ROBOTO.semiBold,
      sdkThemeColorHex: selectedThemeHex,
    });
    setIsSDKInitialized(true);
    initRef.current = true;
    setShowFlowButtons(true);
    if (cid.length > 0) {
      await AsyncStorage.setItem(STORAGE_LAST_CLIENT, cid);
      const map = await loadCredentialMap();
      map[cid] = {sdkToken: token};
      await saveCredentialMap(map);
    }
  }, [
    clientID,
    sdkToken,
    selectedLocale.code,
    selectedThemeHex,
  ]);

  const onInitialize = async () => {
    setStatusLine(null);
    if (Platform.OS !== 'ios') {
      return;
    }
    try {
      await performInitialize();
      setStatusLine('SDK initialized.');
    } catch (e) {
      Alert.alert('Validation', formatNativeError(e));
    }
  };

  const ensureInitializedThen = async (fn: () => Promise<void>) => {
    if (Platform.OS !== 'ios') {
      return;
    }
    try {
      if (!initRef.current) {
        await performInitialize();
      }
      await fn();
    } catch (e) {
      Alert.alert('BoltEarth', formatNativeError(e));
    }
  };

  const onStartScan = () =>
    void ensureInitializedThen(() => BoltEarthSDK.presentChargerFlow());

  const onBookingListing = () =>
    void ensureInitializedThen(() =>
      BoltEarthSDK.presentBookingHistoryFlow({}),
    );

  const onLogout = () =>
    void ensureInitializedThen(async () => {
      const serverOk = await BoltEarthSDK.logout();
      setIsSDKInitialized(false);
      initRef.current = false;
      setShowFlowButtons(false);
      setStatusLine(
        serverOk
          ? 'Logged out; server session cleared.'
          : 'Logged out locally; server response was unsuccessful or unreachable.',
      );
    });

  if (Platform.OS !== 'ios') {
    return (
      <SafeAreaView style={styles.androidOnly} edges={['top', 'bottom']}>
        <Text style={styles.androidOnlyTitle}>BoltEarth demo</Text>
        <Text style={styles.androidOnlyBody}>
          The native bridge (`BoltEarthBridge`) targets iOS. Run this screen on an
          iOS simulator or device to exercise the SDK flows.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior="padding"
        style={styles.flex}
        keyboardVerticalOffset={0}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled>
          <Text style={styles.screenTitle}>BoltEarth SDK (RN)</Text>
          {statusLine ? (
            <Text style={styles.statusLine}>{statusLine}</Text>
          ) : null}

          <Text style={styles.label}>Client ID</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Client ID"
            placeholderTextColor="#999"
            value={clientID}
            onChangeText={setClientID}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
          />

          <Text style={styles.label}>SDK token</Text>
          <TextInput
            style={styles.input}
            placeholder="SDK token"
            placeholderTextColor="#999"
            value={sdkToken}
            onChangeText={setSdkToken}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
          />

          <Text style={styles.label}>SDK language</Text>
          <Pressable
            style={styles.languageButton}
            onPress={() => setLangPickerOpen(true)}
            accessibilityLabel={`SDK language: ${selectedLocale.displayName} (${selectedLocale.code})`}>
            <Text style={styles.languageButtonText} numberOfLines={1}>
              {selectedLocale.displayName} ({selectedLocale.code})
            </Text>
          </Pressable>

          <Pressable style={styles.btnPrimary} onPress={onInitialize}>
            <Text style={styles.btnPrimaryText}>Initialize</Text>
          </Pressable>

          {showFlowButtons ? (
            <>
              <Pressable style={styles.btnScan} onPress={onStartScan}>
                <Text style={styles.btnScanText}>Start scan flow</Text>
              </Pressable>
              <Pressable style={styles.btnBooking} onPress={onBookingListing}>
                <Text style={styles.btnBookingText}>Booking listing</Text>
              </Pressable>
              <Pressable style={styles.btnLogout} onPress={onLogout}>
                <Text style={styles.btnLogoutText}>Log out</Text>
              </Pressable>
            </>
          ) : null}

          <View style={styles.swatchRow}>
            {THEME_SWATCHES.map(s => {
              const selected = selectedSwatchId === s.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => {
                    setSelectedSwatchId(s.id);
                    setSelectedThemeHex(s.hex);
                  }}
                  style={[
                    styles.swatch,
                    {backgroundColor: s.color},
                    selected && styles.swatchSelected,
                  ]}
                  accessibilityLabel={`Theme ${s.hex}`}
                />
              );
            })}
          </View>

          <View style={[styles.previewBlock, {maxWidth: width - 48}]}>
            <Text style={styles.previewHeading}>Typography preview</Text>
            <Text style={styles.previewHint}>
              Roboto-Regular / SemiBold / Bold live under ios/SampleFont and are copied into the app
              via the Xcode synced group; declare them under UIAppFonts as the .ttf file names only.
              Android copies the same files to android/app/src/main/assets/fonts. Use the PostScript-style
              fontFamily strings below—they match what native passes as sdkRegularFontName,
              sdkSemiBoldFontName, and sdkBoldFontName.
            </Text>
            {FONT_SLOTS.map(({title, param, postScript}) => (
              <View key={param} style={styles.slotBlock}>
                <Text style={styles.slotTitle}>{title}</Text>
                <Text style={[styles.samplePhrase, {fontFamily: postScript}]}>
                  The quick brown fox jumps over lazy dogs.
                </Text>
                <Text style={styles.slotTechnical}>
                  {param} → {postScript}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        <Modal
          visible={langPickerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setLangPickerOpen(false)}>
          <View style={styles.modalRoot}>
            <Pressable
              style={styles.modalBackdrop}
              accessibilityRole="button"
              accessibilityLabel="Dismiss language picker"
              onPress={() => setLangPickerOpen(false)}
            />
            <View style={styles.modalCardWrap} pointerEvents="box-none">
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>SDK language</Text>
                <ScrollView style={styles.modalList}>
                  {DEMO_LOCALIZATION.map(loc => {
                    const selected = loc.code === selectedLocale.code;
                    return (
                      <Pressable
                        key={loc.code}
                        style={styles.modalRow}
                        onPress={() => {
                          setSelectedLocale(loc);
                          setLangPickerOpen(false);
                        }}>
                        <Text
                          style={
                            selected
                              ? styles.modalRowTextSelected
                              : styles.modalRowText
                          }>
                          {loc.displayName} ({loc.code})
                          {selected ? '  ✓' : ''}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
                <Pressable
                  style={styles.modalDismiss}
                  onPress={() => setLangPickerOpen(false)}>
                  <Text style={styles.modalDismissText}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  safe: {flex: 1, backgroundColor: '#fff'},
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    alignItems: 'stretch',
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'center',
  },
  statusLine: {
    fontSize: 14,
    color: '#1a8f4a',
    marginBottom: 12,
    textAlign: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3d4049',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#c8cacd',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 14,
    color: '#0f1320',
    backgroundColor: '#fff',
  },
  languageButton: {
    marginTop: 4,
    minHeight: 40,
    borderRadius: 6,
    backgroundColor: Platform.select({
      ios: '#f2f2f7',
      default: '#f0f0f0',
    }),
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0f1320',
  },
  btnPrimary: {
    marginTop: 20,
    alignSelf: 'center',
    backgroundColor: '#007aff',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
  },
  btnPrimaryText: {color: '#fff', fontSize: 16, fontWeight: '600'},
  btnScan: {
    marginTop: 16,
    alignSelf: 'center',
    backgroundColor: '#2ecc71',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
  },
  btnScanText: {color: '#fff', fontSize: 16, fontWeight: '600'},
  btnBooking: {
    marginTop: 16,
    alignSelf: 'center',
    backgroundColor: '#5856d6',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
  },
  btnBookingText: {color: '#fff', fontSize: 16, fontWeight: '600'},
  btnLogout: {
    marginTop: 16,
    alignSelf: 'center',
    backgroundColor: '#c0392b',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
  },
  btnLogoutText: {color: '#fff', fontSize: 16, fontWeight: '600'},
  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 280,
    marginTop: 28,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 6,
  },
  swatchSelected: {
    transform: [{scale: 1.2}],
    borderWidth: 2,
    borderColor: '#1a1a1a',
  },
  previewBlock: {
    marginTop: 24,
    alignSelf: 'center',
    width: '100%',
  },
  previewHeading: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2a2f3d',
    marginBottom: 8,
  },
  previewHint: {
    fontSize: 12,
    color: '#6a6f7a',
    lineHeight: 16,
    marginBottom: 16,
  },
  slotBlock: {marginBottom: 18},
  slotTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2a2f3d',
    marginBottom: 4,
  },
  samplePhrase: {
    fontSize: 20,
    lineHeight: 28,
    color: '#10121c',
    marginBottom: 6,
  },
  slotTechnical: {
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#6a6f7a',
    marginBottom: 4,
  },
  androidOnly: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  androidOnlyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  androidOnlyBody: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    textAlign: 'center',
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modalCardWrap: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    maxHeight: '70%',
    overflow: 'hidden',
    alignSelf: 'stretch',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  modalList: {maxHeight: 320},
  modalRow: {paddingVertical: 14, paddingHorizontal: 16},
  modalRowText: {fontSize: 16, color: '#0f1320'},
  modalRowTextSelected: {fontSize: 16, color: '#007aff', fontWeight: '600'},
  modalDismiss: {
    padding: 14,
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e0e0e0',
  },
  modalDismissText: {fontSize: 16, color: '#007aff', fontWeight: '600'},
});
