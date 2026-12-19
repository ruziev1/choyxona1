import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MenuScreen from './src/screens/MenuScreen';
import CartScreen from './src/screens/CartScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import OrderDetailScreen from './src/screens/OrderDetailScreen';
import { colors } from './src/utils';

export default function App() {
  // Qaysi ekran ochiqligini oddiy useState bilan saqlaymiz:
  // 'menu' | 'cart' | 'orders' | 'detail'
  const [screen, setScreen] = useState('menu');
  const [orderId, setOrderId] = useState(null); // tafsilot ekrani uchun

  // Savat: [{ id, name, price, quantity }]
  const [cart, setCart] = useState([]);

  // Savatga qo'shish: bor bo'lsa sonini oshiramiz
  function addToCart(item) {
    const exists = cart.find((c) => c.id === item.id);
    if (exists) {
      setCart(cart.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)));
    } else {
      setCart([...cart, { id: item.id, name: item.name, price: item.price, quantity: 1 }]);
    }
  }

  // Sonini o'zgartirish, 0 bo'lsa savatdan chiqaramiz
  function changeQuantity(id, delta) {
    setCart(
      cart
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }

  // Buyurtma tafsiloti ekranini ochish
  function openOrder(id) {
    setOrderId(id);
    setScreen('detail');
  }

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  // Har ekranning sarlavhasi
  const titles = {
    menu: 'Menyu',
    cart: 'Savat',
    orders: 'Buyurtmalar',
    detail: 'Buyurtma',
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StatusBar style="light" />

        {/* Yuqori panel */}
        <View style={styles.header}>
          {screen === 'detail' && (
            <Pressable onPress={() => setScreen('orders')} hitSlop={10}>
              <Text style={styles.back}>←</Text>
            </Pressable>
          )}
          <Text style={styles.headerTitle}>{titles[screen]}</Text>
        </View>

        {/* Ochiq ekran */}
        <View style={styles.body}>
          {screen === 'menu' && <MenuScreen cart={cart} addToCart={addToCart} />}
          {screen === 'cart' && (
            <CartScreen
              cart={cart}
              changeQuantity={changeQuantity}
              clearCart={() => setCart([])}
              onOrdered={openOrder}
              goToMenu={() => setScreen('menu')}
            />
          )}
          {screen === 'orders' && <OrdersScreen openOrder={openOrder} />}
          {screen === 'detail' && (
            <OrderDetailScreen orderId={orderId} goBack={() => setScreen('orders')} />
          )}
        </View>

        {/* Pastki menyu (tab bar) */}
        <View style={styles.tabbar}>
          <TabButton label="Menyu" active={screen === 'menu'} onPress={() => setScreen('menu')} />
          <TabButton
            label={cartCount > 0 ? `Savat (${cartCount})` : 'Savat'}
            active={screen === 'cart'}
            onPress={() => setScreen('cart')}
          />
          <TabButton
            label="Buyurtmalar"
            active={screen === 'orders' || screen === 'detail'}
            onPress={() => setScreen('orders')}
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// Pastki menyudagi bitta tugma
function TabButton({ label, active, onPress }) {
  return (
    <Pressable style={styles.tab} onPress={onPress}>
      <View style={[styles.tabDot, active && { backgroundColor: colors.accent }]} />
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 14, backgroundColor: colors.brand,
  },
  back: { color: '#fff', fontSize: 22 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  body: { flex: 1, backgroundColor: colors.bg },
  tabbar: {
    flexDirection: 'row', backgroundColor: colors.panel,
    borderTopWidth: 1, borderTopColor: colors.line,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, gap: 4 },
  tabDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'transparent' },
  tabText: { color: colors.muted, fontSize: 13 },
  tabTextActive: { color: colors.brand, fontWeight: '700' },
});
