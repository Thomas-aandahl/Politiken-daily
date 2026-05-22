import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import WebView from 'react-native-webview';
import { Colors } from '@/constants/colors';

interface Props {
  /** Specific video ID: e.g. "dQw4w9WgXcQ" — get from youtube.com/watch?v=XXXXX */
  videoId?: string;
  height?: number;
}

export default function YouTubePlayer({ videoId, height = 220 }: Props) {
  const [loading, setLoading] = useState(true);

  // If no specific videoId, fall back to DR Nyheder's upload playlist
  const embedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`
    : `https://www.youtube.com/embed?listType=user_uploads&list=drnyheder&rel=0&modestbranding=1`;

  return (
    <View style={[styles.container, { height }]}>
      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.primary} size="small" />
        </View>
      )}
      <WebView
        source={{ uri: embedUrl }}
        style={styles.webview}
        onLoad={() => setLoading(false)}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        scrollEnabled={false}
        allowsFullscreenVideo
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#111',
    borderRadius: 10,
    overflow: 'hidden',
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111',
    zIndex: 1,
  },
  webview: { flex: 1 },
});
