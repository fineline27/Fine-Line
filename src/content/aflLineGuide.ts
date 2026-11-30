/** Copy for the AFL picks tab — win-total lines and locking before the season starts. */

export const AFL_LINE_GUIDE = {
  title: 'Rules',
  hintCollapsed: 'Lines, locks, stakes, and when picks close',
  hintExpanded: 'Tap to hide',
  bullets: [
    'Each club card shows a live season win-total line. It can update as the board changes, so checking in again before picks lock may give you a better number for your OVER or UNDER view.',
    'Tap OVER or UNDER to save a pick and lock that line on your card. You keep that locked number for grading even if the current line moves later.',
    'If the line moves after you’ve picked, your card shows your locked line vs the current line — and a NEW LINE prompt if you want to switch sides (keep your old lock or accept the new line).',
    'One pick card covers every AFL league you’re in. Classic and Stakes share the same picks — set a 1–3 stake per club for Stakes.',
  ],
} as const;