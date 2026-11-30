import { Text, StyleSheet } from 'react-native';

import { AFL_LINE_GUIDE } from '../content/aflLineGuide';
import { CollapsiblePanel } from './CollapsiblePanel';
import { colors } from '../theme/colors';

type Props = {
  lockAtLabel: string;
  countdownLabel: string;
};

export function AflLineGuidePanel({ lockAtLabel, countdownLabel }: Props) {
  return (
    <CollapsiblePanel
      title={AFL_LINE_GUIDE.title}
      hintCollapsed={`${countdownLabel} · ${AFL_LINE_GUIDE.hintCollapsed}`}
      hintExpanded={AFL_LINE_GUIDE.hintExpanded}
      defaultExpanded={false}
      wrapStyle={styles.wrap}
      toggleStyle={styles.toggle}
    >
      <Text style={styles.countdown}>{countdownLabel}</Text>
      {AFL_LINE_GUIDE.bullets.map((line) => (
        <Text key={line} style={styles.bullet}>
          · {line}
        </Text>
      ))}
      <Text style={styles.bullet}>
        · You can edit every pick and stake until the first game ({lockAtLabel}). After that, picks
        are locked for the season.
      </Text>
    </CollapsiblePanel>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  toggle: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  countdown: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  bullet: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 8,
  },
});