import * as Linking from 'expo-linking';
import { useEffect } from 'react';

interface Props {
  url: string;
  onClose: () => void;
}

// Opens URL in the system browser (Expo Go compatible — no native WebView needed).
// Calls onClose immediately so state resets and the button can be tapped again.
export default function PolitikenWebView({ url, onClose }: Props) {
  useEffect(() => {
    Linking.openURL(url).catch(() => {});
    onClose();
  }, []);

  return null;
}
