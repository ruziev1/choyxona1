import { Text, StyleSheet } from 'react-native';
import { STATUS_LABELS, STATUS_COLORS } from '../utils';

// Buyurtma holatini rangli yorliq qilib ko'rsatadi
export default function StatusBadge({ status }) {
  const c = STATUS_COLORS[status];
  return (
    <Text style={[styles.badge, { backgroundColor: c.bg, color: c.text }]}>
      {STATUS_LABELS[status]}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
});
