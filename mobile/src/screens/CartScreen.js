import { useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { createOrder } from '../api';
import { formatPrice, colors } from '../utils';

// Savat ekrani: miqdor, ism va buyurtma berish
export default function CartScreen({ cart, changeQuantity, clearCart, onOrdered, goToMenu }) {
  const [customerName, setCustomerName] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  // Ko'rsatish uchun taxminiy jami. Haqiqiy jamini backend hisoblaydi.
  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  // Buyurtmani backendga yuborish
  async function handleOrder() {
    setError('');
    setSending(true);
    try {
      const order = await createOrder({
        customerName,
        items: cart.map((c) => ({ menuItemId: c.id, quantity: c.quantity })),
      });
      clearCart();
      setCustomerName('');
      onOrdered(order.id); // buyurtma tafsilotiga o'tamiz
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  // Savat bo'sh holati
  if (cart.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Savat bo'sh</Text>
        <Text style={styles.muted}>Menyudan biror taom tanlang</Text>
        <Pressable style={styles.btn} onPress={goToMenu}>
          <Text style={styles.btnText}>Menyuga o'tish</Text>
        </Pressable>
      </View>
    );
  }

  return (
    // iPhone da klaviatura ochilganda ism maydonini yopib qo'ymasligi uchun
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 16 }}
      keyboardShouldPersistTaps="handled" // klaviatura ochiq bo'lsa ham tugma birinchi bosishda ishlaydi
    >
      <View style={styles.panel}>
        {cart.map((c) => (
          <View key={c.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{c.name}</Text>
              <Text style={styles.muted}>{formatPrice(c.price * c.quantity)}</Text>
            </View>
            <View style={styles.qty}>
              <Pressable style={styles.qtyBtn} onPress={() => changeQuantity(c.id, -1)}>
                <Text style={styles.qtyText}>−</Text>
              </Pressable>
              <Text style={styles.qtyValue}>{c.quantity}</Text>
              <Pressable style={styles.qtyBtn} onPress={() => changeQuantity(c.id, 1)}>
                <Text style={styles.qtyText}>+</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.panel}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Jami</Text>
          <Text style={styles.total}>{formatPrice(total)}</Text>
        </View>

        <Text style={styles.label}>Ismingiz</Text>
        <TextInput
          style={styles.input}
          value={customerName}
          onChangeText={setCustomerName}
          placeholder="Masalan: Ali"
          placeholderTextColor="#b0a69c"
          autoCapitalize="words"
          returnKeyType="done"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={[styles.btn, sending && { opacity: 0.6 }]} onPress={handleOrder} disabled={sending}>
          <Text style={styles.btnText}>{sending ? 'Yuborilmoqda...' : 'Buyurtma berish'}</Text>
        </Pressable>
        <Pressable onPress={clearCart} style={{ alignItems: 'center', marginTop: 12 }}>
          <Text style={styles.muted}>Savatni tozalash</Text>
        </Pressable>
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Ekran uslublari
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  title: { fontSize: 22, fontWeight: '700', color: colors.ink },
  panel: { backgroundColor: colors.panel, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 16 },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  name: { fontSize: 16, fontWeight: '600', color: colors.ink },
  muted: { color: colors.muted, fontSize: 13 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 34, height: 34, borderRadius: 8, borderWidth: 1, borderColor: colors.line,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff',
  },
  qtyText: { fontSize: 18, color: colors.ink },
  qtyValue: { minWidth: 18, textAlign: 'center', fontWeight: '600' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  totalLabel: { fontSize: 16, color: colors.ink },
  total: { fontSize: 24, fontWeight: '700', color: colors.accent },
  label: { fontWeight: '600', marginBottom: 6, color: colors.ink },
  input: {
    borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12,
    backgroundColor: '#fff', marginBottom: 12, fontSize: 16,
  },
  error: { color: colors.danger, marginBottom: 12 },
  btn: { backgroundColor: colors.brand, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
