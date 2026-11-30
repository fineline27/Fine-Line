import { Text, StyleSheet } from 'react-native';

import { AFL_LINE_GUIDE } from '../content/aflLineGuide';
import { CollapsiblePanel } from './CollapsiblePanel';
import { colors } from '../theme/colors';

type Props = {
  lockAtLabel: string;
};

export function AflLineGuidePanel({ lockAtLabel }: Props) {
  return (
    <CollapsiblePanel
      title={AFL_LINE_GUIDE.title}
      hintCollapsed={AFL_LINE_GUIDE.hintCollapsed}
      hintExpanded={AFL_LINE_GUIDE.hintExpanded}
      defaultExpanded
      wrapStyle={styles.wrap}
      toggleStyle={styles.toggle}
    >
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
  bullet: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 8,
  },
});