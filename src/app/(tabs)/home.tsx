import { PicksSelectionView } from '../../components/PicksSelectionView';
import { useAuth } from '../../contexts/AuthContext';

export default function HomeTabScreen() {
  const { session, isLoading: authLoading } = useAuth();

  return (
    <PicksSelectionView
      menuActive="home"
      selectionEnabled={!authLoading && Boolean(session)}
    />
  );
}