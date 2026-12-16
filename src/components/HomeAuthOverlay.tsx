import { Link, router, type Href } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AuthCaptcha, type AuthCaptchaHandle } from './AuthCaptcha';
import { LegalFooterLinks } from './LegalFooterLinks';
import { useAuth } from '../contexts/AuthContext';
import { mapSignInError, mapSignUpError } from '../lib/authErrors';
import { isCaptchaConfigured } from '../lib/captcha';
import { validateUsername } from '../lib/displayName';
import { colors } from '../theme/colors';

const TERMS_HREF = '/terms' as Href;
const PRIVACY_HREF = '/privacy' as Href;

type Mode = 'sign-in' | 'sign-up';

type Props = {
  mode: Mode;
  onClose: () => void;
  /** Where to send the user after a successful sign-in (defaults to Home). */
  successHref?: Href;
};

export function HomeAuthOverlay({ mode: initialMode, onClose, successHref = '/home' }: Props) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<AuthCaptchaHandle>(null);
  const captchaRequired = isCaptchaConfigured();
  const captchaReady = !captchaRequired || Boolean(captchaToken);
  const nativeCaptchaBlock = captchaRequired && Platform.OS !== 'web';

  async function onSignIn() {
    if (nativeCaptchaBlock) {
      setError('Use the Fine Line website in your browser to sign in (Cloudflare verification).');
      return;
    }
    if (captchaRequired && !captchaToken) {
      setError('Complete the security check below, then try again.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email.trim(), password, captchaToken);
      router.replace(successHref);
    } catch (err) {
      setError(mapSignInError(err));
      captchaRef.current?.reset();
    } finally {
      setSubmitting(false);
    }
  }

  async function onSignUp() {
    if (!acceptedLegal) {
      setError('Please agree to the Terms and Privacy Policy to create an account.');
      return;
    }
    const usernameError = validateUsername(username);
    if (usernameError) {
      setError(usernameError);
      return;
    }
    if (nativeCaptchaBlock) {
      setError('Create your account on the Fine Line website in your browser (Cloudflare verification).');
      return;
    }
    if (captchaRequired && !captchaToken) {
      setError('Complete the security check below, then try again.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await signUp(email.trim(), password, username.trim(), captchaToken);
      setMessage('Account created. Sign in below to start picking.');
      setMode('sign-in');
    } catch (err) {
      setError(mapSignUpError(err));
      captchaRef.current?.reset();
    } finally {
      setSubmitting(false);
    }
  }

  const isSignIn = mode === 'sign-in';

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetContent}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{isSignIn ? 'Sign in' : 'Create account'}</Text>
              <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Close">
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>
            <Text style={styles.sheetHint}>
              {isSignIn
                ? 'Your pick card is waiting — sign in to lock OVER / UNDER and join the pool.'
                : 'Free account · username on leaderboards · pick AFL win totals now.'}
            </Text>

            {isSignIn ? (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </>
            ) : (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Username"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={username}
                  onChangeText={setUsername}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password (6+ characters)"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
                <Pressable
                  style={styles.consentRow}
                  onPress={() => setAcceptedLegal((v) => !v)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: acceptedLegal }}
                >
                  <View style={[styles.checkbox, acceptedLegal && styles.checkboxOn]}>
                    {acceptedLegal ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>
                  <View style={styles.consentTextWrap}>
                    <Text style={styles.consentText}>I am at least 13 and agree to the </Text>
                    <Link href={TERMS_HREF} style={styles.consentLink}>
                      Terms
                    </Link>
                    <Text style={styles.consentText}> and </Text>
                    <Link href={PRIVACY_HREF} style={styles.consentLink}>
                      Privacy Policy
                    </Link>
                    <Text style={styles.consentText}>.</Text>
                  </View>
                </Pressable>
              </>
            )}

            <AuthCaptcha ref={captchaRef} onToken={setCaptchaToken} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {message ? <Text style={styles.message}>{message}</Text> : null}

            <Pressable
              style={[
                styles.button,
                (!isSignIn && (!acceptedLegal || !captchaReady || nativeCaptchaBlock)) ||
                (isSignIn && (!captchaReady || nativeCaptchaBlock))
                  ? styles.buttonDisabled
                  : null,
              ]}
              onPress={() => void (isSignIn ? onSignIn() : onSignUp())}
              disabled={
                submitting ||
                (isSignIn ? !captchaReady || nativeCaptchaBlock : !acceptedLegal || !captchaReady || nativeCaptchaBlock)
              }
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>{isSignIn ? 'Sign in & pick sides' : 'Sign up'}</Text>
              )}
            </Pressable>

            <Pressable
              style={styles.switchMode}
              onPress={() => {
                setError(null);
                setMessage(null);
                setMode(isSignIn ? 'sign-up' : 'sign-in');
              }}
            >
              <Text style={styles.switchModeText}>
                {isSignIn ? (
                  <>
                    New here? <Text style={styles.switchModeAccent}>Create an account</Text>
                  </>
                ) : (
                  <>
                    Already have an account? <Text style={styles.switchModeAccent}>Sign in</Text>
                  </>
                )}
              </Text>
            </Pressable>

            {!isSignIn ? <LegalFooterLinks compact /> : null}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
  },
  sheetContent: {
    padding: 20,
    paddingBottom: Platform.OS === 'web' ? 28 : 36,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sheetTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  close: {
    color: colors.textMuted,
    fontSize: 22,
    fontWeight: '600',
    padding: 4,
  },
  sheetHint: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    color: colors.textPrimary,
    fontSize: 16,
    marginBottom: 10,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  checkmark: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  consentTextWrap: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  consentText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  consentLink: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 19,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 17,
  },
  error: {
    color: colors.statusNeedsWork,
    marginBottom: 8,
    fontSize: 13,
  },
  message: {
    color: colors.statusOnTrack,
    marginBottom: 8,
    fontSize: 13,
  },
  switchMode: {
    marginTop: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  switchModeText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  switchModeAccent: {
    color: colors.accent,
    fontWeight: '800',
  },
});