import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { getOrder, updateOrderStatus, deleteOrder } from '../api';
import { formatPrice, formatDate, STATUS_LABELS, NEXT_STATUS, colors } from '../utils';
import StatusBadge from '../components/StatusBadge';

// Bitta buyurtma ekrani
export default function OrderDetailScreen({ orderId, goBack }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Buyurtmani id bo'yicha yuklaymiz
  useEffect(() => {
    getOrder(orderId).then(setOrder).catch((err) => setError(err.message));
  }, [orderId]);

  // Keyingi holatga o'tkazish
  async function nextStatus() {
    try {
      setOrder(await updateOrderStatus(order.id, NEXT_STATUS[order.status]));
    } catch (err) {
      setError(err.message);
    }
  }

  // O'chirib, ro'yxatga qaytish
  async function handleDelete() {
    await deleteOrder(order.id);
    goBack();
  }

  if (error) return <Text style={[styles.error, { padding: 16 }]}>{error}</Text>;
  if (!order) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.brand} />;

  const steps = Object.keys(STATUS_LABELS);
  const current = steps.indexOf(order.status);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={styles.head}>
        <View>
          <Text style={styles.title}>Buyurtma #{order.id}</Text>
          <Text style={styles.muted}>{order.customerName} · {formatDate(order.createdAt)}</Text>
        </View>
        <StatusBadge status={order.status} />
      </View>

      {/* Holat bosqichlari: bajarilganlari yashil */}
      <View style={styles.steps}>
        {steps.map((s, i) => (
          <View key={s} style={styles.step}>
            <View style={[styles.dot, i <= current && styles.dotDone]}>
              <Text style={[styles.dotText, i <= current && { color: '#fff' }]}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepText, i <= current && { color: colors.ink }]}>
              {STATUS_LABELS[s]}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.panel}>
        {order.items.map((item) => (
          <View key={item.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.menuItem.name}</Text>
              <Text style={styles.muted}>{formatPrice(item.price)} × {item.quantity}</Text>
            </View>
            <Text style={styles.name}>{formatPrice(item.price * item.quantity)}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={{ fontSize: 16 }}>Jami</Text>
          <Text style={styles.total}>{formatPrice(order.total)}</Text>
        </View>
      </View>

      {NEXT_STATUS[order.status] && (
        <Pressable style={styles.btn} onPress={nextStatus}>
          <Text style={styles.btnText}>→ {STATUS_LABELS[NEXT_STATUS[order.status]]}</Text>
        </Pressable>
      )}

      {/* O'chirishdan oldin tasdiqlash so'raymiz */}
      {confirmDelete ? (
        <View style={styles.confirm}>
          <Text style={{ color: colors.ink }}>Rostdan o'chirilsinmi?</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable style={[styles.smallBtn, { backgroundColor: colors.danger }]} onPress={handleDelete}>
              <Text style={styles.btnText}>Ha</Text>
            </Pressable>
            <Pressable style={[styles.smallBtn, { backgroundColor: colors.muted }]} onPress={() => setConfirmDelete(false)}>
              <Text style={styles.btnText}>Yo'q</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable onPress={() => setConfirmDelete(true)} style={{ alignItems: 'center' }}>
          <Text style={{ color: colors.danger }}>Buyurtmani o'chirish</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

// Ekran uslublari
const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: 22, fontWeight: '700', color: colors.ink },
  muted: { color: colors.muted, fontSize: 13, marginTop: 2 },
  steps: { flexDirection: 'row', justifyContent: 'space-between' },
  step: { alignItems: 'center', gap: 6, flex: 1 },
  dot: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: colors.line,
    alignItems: 'center', justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.brand },
  dotText: { fontWeight: '700', color: colors.muted },
  stepText: { fontSize: 12, color: colors.muted },
  panel: { backgroundColor: colors.panel, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 16 },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  name: { fontSize: 15, fontWeight: '600', color: colors.ink },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 12 },
  total: { fontSize: 22, fontWeight: '700', color: colors.accent },
  btn: { backgroundColor: colors.brand, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  confirm: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fbe9e5', padding: 12, borderRadius: 10,
  },
  smallBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  error: { color: colors.danger },
});
