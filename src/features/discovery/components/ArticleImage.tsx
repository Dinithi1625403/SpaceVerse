import { useState } from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { safeArticleUrl } from '../utils/article';

export default function ArticleImage({ uri, title, style }: { uri?: string | null; title: string; style: StyleProp<ImageStyle> }) {
  const [failedUri, setFailedUri] = useState<string>();
  const remote = safeArticleUrl(uri);
  return <Image
    source={remote && failedUri !== remote ? { uri: remote } : require('../../../../assets/images/saturn.jpg')}
    onError={() => setFailedUri(remote)}
    style={style}
    resizeMode="cover"
    accessibilityLabel={remote && failedUri !== remote ? title : 'Saturn — NASA/JPL/Space Science Institute fallback image'}
  />;
}
