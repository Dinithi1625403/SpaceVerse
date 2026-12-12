// Present a labeled count using shared panel and typography styles.
import { Text, View } from 'react-native';
import { useTheme } from '../theme';
export default function StatCard({ value, label }: { value: number; label: string }) {
  const { ui } = useTheme();
  return <View style={[ui.panel, { flexGrow: 1, flexBasis: 90 }]}><Text style={ui.title}>{value}</Text><Text style={ui.caption}>{label}</Text></View>;
}
