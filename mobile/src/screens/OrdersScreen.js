import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { getOrders } from '../api';
import { formatPrice, formatDate, colors } from '../utils';
import StatusBadge from '../components/StatusBadge';

// Buyurtmalar ro'yxati ekrani
export default function OrdersScreen({ openOrder }) {
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Buyurtmalarni yuklash
  async function loadOrders() {
    setRefreshing(true);
    setError('');
    try {
      setOrders(await getOrders());
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }

  // Ekran ochilganda yuklaymiz
  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => String(o.id)}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshing={refreshing}
      onRefresh={loadOrders} // pastga tortib yangilash
      ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : null}
      ListEmptyComponent={!refreshing && <Text style={styles.empty}>Buyurtmalar yo'q</Text>}
      renderItem={({ item }) => (
        <Pressable style={styles.card} onPress={() => openOrder(item.id)}>
          <View style={styles.top}>
            <Text style={styles.name}>#{item.id} · {item.customerName}</Text>
            <StatusBadge status={item.status} />
          </View>
          <Text style={styles.muted} numberOfLines={1}>
            {item.items.map((i) => `${i.menuItem.name} ×${i.quantity}`).join(', ')}
          </Text>
          <View style={styles.top}>
            <Text style={styles.muted}>{formatDate(item.createdAt)}</Text>
            <Text style={styles.total}>{formatPrice(item.total)}</Text>
          </View>
        </Pressable>
      )}
    />
  );
}

// Ekran uslublari
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel, borderRadius: 14, borderWidth: 1, borderColor: colors.line,
    padding: 16, gap: 8,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: colors.ink },
  muted: { color: colors.muted, fontSize: 13 },
  total: { color: colors.accent, fontWeight: '700', fontSize: 16 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
  error: { color: colors.danger, marginBottom: 8 },
});
