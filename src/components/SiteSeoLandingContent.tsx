import { Platform, StyleSheet, Text, View } from 'react-native';

import { SITE_SEO } from '../lib/siteSeo';
import { colors } from '../theme/colors';

const sections = SITE_SEO.landingSections ?? [];
const faq = SITE_SEO.faq ?? [];

/**
 * Crawlable copy for search engines — muted block at the bottom of the public home landing.
 * Does not affect native app layout (web only).
 */
export function SiteSeoLandingContent() {
  if (Platform.OS !== 'web' || sections.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      {sections.map((section) => (
        <View key={section.heading} style={styles.section}>
          <Text style={styles.heading} accessibilityRole="header">
            {section.heading}
          </Text>
          <Text style={styles.body}>{section.body}</Text>
        </View>
      ))}
      {faq.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.heading} accessibilityRole="header">
            Frequently asked questions
          </Text>
          {faq.map((item) => (
            <View key={item.question} style={styles.faqItem}>
              <Text style={styles.faqQuestion}>{item.question}</Text>
              <Text style={styles.body}>{item.answer}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    maxWidth: 560,
  },
  section: {
    marginBottom: 16,
  },
  heading: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 6,
  },
  body: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  faqItem: {
    marginTop: 10,
  },
  faqQuestion: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    marginBottom: 4,
  },
});