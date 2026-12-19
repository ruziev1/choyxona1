import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, Pressable, ScrollView, ActivityIndicator, StyleSheet,
} from 'react-native';
import { getMenu } from '../api';
import { formatPrice, colors } from '../utils';

// Menyu ekrani
export default function MenuScreen({ cart, addToCart }) {
  const [menu, setMenu] = useState([]);
  const [category, setCategory] = useState('Hammasi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Backenddan menyuni yuklash
  async function loadMenu() {
    setError('');
    try {
      setMenu(await getMenu());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Ekran ochilganda bir marta yuklaymiz
  useEffect(() => {
    loadMenu();
  }, []);

  // Takrorlanmas kategoriyalar ro'yxati
  const categories = ['Hammasi', ...new Set(menu.map((m) => m.category))];
  // Sotuvda yo'q taomlarni mijozga ko'rsatmaymiz
  const shown = menu.filter(
    (m) => m.available && (category === 'Hammasi' || m.category === category)
  );
  const inCart = (id) => cart.find((c) => c.id === id)?.quantity || 0;

  // Yuklanish va xato holatlari
  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.brand} />;
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.btn} onPress={loadMenu}>
          <Text style={styles.btnText}>Qayta urinish</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Kategoriyalar — gorizontal aylantiriladi */}
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {categories.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.tab, c === category && styles.tabActive]}
            >
              <Text style={[styles.tabText, c === category && { color: '#fff' }]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Taomlar ro'yxati */}
      <FlatList
        data={shown}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshing={false}
        onRefresh={loadMenu}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.chip}>{item.category}</Text>
              <Text style={styles.name}>{item.name}</Text>
              {item.description ? <Text style={styles.muted}>{item.description}</Text> : null}
              <Text style={styles.price}>{formatPrice(item.price)}</Text>
            </View>
            <Pressable style={styles.btn} onPress={() => addToCart(item)}>
              <Text style={styles.btnText}>
                {inCart(item.id) ? `Savatda: ${inCart(item.id)}` : '+ Savatga'}
              </Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

// Ekran uslublari
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  error: { color: colors.danger, textAlign: 'center' },
  tabs: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  tab: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: colors.line, backgroundColor: colors.panel,
  },
  tabActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  tabText: { color: colors.ink, fontSize: 14 },
  card: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 12, padding: 16,
    backgroundColor: colors.panel, borderRadius: 14, borderWidth: 1, borderColor: colors.line,
  },
  chip: { fontSize: 12, color: colors.muted },
  name: { fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: 2 },
  muted: { color: colors.muted, fontSize: 13, marginTop: 2 },
  price: { color: colors.accent, fontWeight: '700', fontSize: 16, marginTop: 8 },
  btn: { backgroundColor: colors.brand, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  btnText: { color: '#fff', fontWeight: '600' },
});
