import { Redirect } from 'expo-router';

import { PicksSelectionView } from '../../components/PicksSelectionView';
import { useAuth } from '../../contexts/AuthContext';

export default function StandingsScreen() {
  const { session, isLoading: authLoading } = useAuth();

  if (!authLoading && !session) {
    return <Redirect href="/login" />;
  }

  return (
    <PicksSelectionView menuActive="picks" selectionEnabled requireSport />
  );
}