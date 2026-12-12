// Provide an image fallback when article imagery is missing or fails to load.
import { useState } from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { useTheme } from '../../../theme';
import { safeArticleUrl } from '../utils/article';

export default function ArticleImage({ uri, title, style }: { uri?: string | null; title: string; style: StyleProp<ImageStyle> }) {
  const { colors } = useTheme();
  const [failedUri, setFailedUri] = useState<string>();
  const remote = safeArticleUrl(uri);
  return <Image
    source={remote && failedUri !== remote ? { uri: remote } : require('../../../../assets/images/saturn.jpg')}
    onError={() => setFailedUri(remote)}
    style={[{ backgroundColor: colors.placeholder }, style]}
    resizeMode="cover"
    accessibilityLabel={remote && failedUri !== remote ? title : 'Saturn — NASA/JPL/Space Science Institute fallback image'}
  />;
}
