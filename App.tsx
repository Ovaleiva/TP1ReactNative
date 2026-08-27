import AsyncStorage from '@react-native-async-storage/async-storage';
import { Manrope_400Regular, Manrope_600SemiBold } from '@expo-google-fonts/manrope';
import { Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Screen = 'counter' | 'todos';
type Filter = 'all' | 'active' | 'completed';
type Todo = { id: string; title: string; completed: boolean };

const STORAGE_KEY = '@tp1/todos';

const headingFont = 'Sora_600SemiBold';
const headingBoldFont = 'Sora_700Bold';
const bodyFont = 'Manrope_400Regular';
const bodyStrongFont = 'Manrope_600SemiBold';

const palette = {
  light: { background: '#F4F7FB', card: '#FFFFFF', text: '#172033', secondary: '#667085', border: '#D8E0EC', primary: '#3563E9' },
  dark: { background: '#101522', card: '#1B2333', text: '#F4F7FB', secondary: '#A7B0C0', border: '#344054', primary: '#7C9CFF' },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_600SemiBold,
    Sora_600SemiBold,
    Sora_700Bold,
  });
  const [screen, setScreen] = useState<Screen>('counter');
  const [darkMode, setDarkMode] = useState(false);
  const colors = darkMode ? palette.dark : palette.light;

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <View style={styles.app}>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>PRÁCTICA BASE</Text>
        <Text style={[styles.title, { color: colors.text }]}>React Native</Text>
        <View style={[styles.tabs, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TabButton label="Contador" active={screen === 'counter'} colors={colors} onPress={() => setScreen('counter')} />
          <TabButton label="Tareas" active={screen === 'todos'} colors={colors} onPress={() => setScreen('todos')} />
        </View>
        {screen === 'counter' ? (
          <CounterScreen darkMode={darkMode} toggleTheme={() => setDarkMode((value) => !value)} colors={colors} />
        ) : <TodoScreen colors={colors} />}
      </View>
    </SafeAreaView>
  );
}

function TabButton({ label, active, colors, onPress }: { label: string; active: boolean; colors: typeof palette.light; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tab, active && { backgroundColor: colors.primary }, pressed && styles.pressed]}>
      <Text style={[styles.tabText, { color: active ? '#FFFFFF' : colors.secondary }]}>{label}</Text>
    </Pressable>
  );
}

function CounterScreen({ darkMode, toggleTheme, colors }: { darkMode: boolean; toggleTheme: () => void; colors: typeof palette.light }) {
  const [count, setCount] = useState(0);
  const reachedLimit = count >= 10;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.rowBetween}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Contador</Text>
        <Pressable onPress={toggleTheme} style={({ pressed }) => [styles.themeButton, { borderColor: colors.border }, pressed && styles.pressed]}>
          <Text style={[styles.bodyText, { color: colors.text }]}>{darkMode ? '☀️ Claro' : '🌙 Oscuro'}</Text>
        </Pressable>
      </View>
      <View style={styles.counterArea}>
        <Text style={[styles.counter, { color: colors.text }]}>{count}</Text>
        <Text style={[styles.helper, { color: reachedLimit ? '#D92D20' : colors.secondary }]}>
          {reachedLimit ? 'Llegaste al máximo de 10' : 'Tocá +1 para incrementar'}
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable disabled={reachedLimit} onPress={() => setCount((value) => value + 1)} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.primary }, reachedLimit && styles.disabled, pressed && styles.pressed]}>
          <Text style={styles.primaryButtonText}>+1</Text>
        </Pressable>
        <Pressable onPress={() => setCount(0)} style={({ pressed }) => [styles.secondaryButton, { borderColor: colors.border }, pressed && styles.pressed]}>
          <Text style={[styles.secondaryButtonText, { color: colors.text }]}>Reset</Text>
        </Pressable>
      </View>
    </View>
  );
}

function TodoScreen({ colors }: { colors: typeof palette.light }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => { if (saved) setTodos(JSON.parse(saved)); })
      .catch(() => Alert.alert('Error', 'No se pudieron recuperar las tareas.'))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos)).catch(() => Alert.alert('Error', 'No se pudieron guardar las tareas.'));
  }, [todos, loaded]);

  const completed = todos.filter((todo) => todo.completed).length;
  const visibleTodos = useMemo(
    () => todos.filter((todo) => filter === 'all' || (filter === 'completed' ? todo.completed : !todo.completed)),
    [todos, filter],
  );

  const addTodo = () => {
    const title = text.trim();
    if (!title) return;
    setTodos((current) => [{ id: `${Date.now()}-${Math.random()}`, title, completed: false }, ...current]);
    setText('');
  };

  const removeTodo = (todo: Todo) => {
    Alert.alert('Eliminar tarea', `¿Querés eliminar “${todo.title}”?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => setTodos((current) => current.filter((item) => item.id !== todo.id)) },
    ]);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.card, styles.todoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Mis tareas</Text>
      <Text style={[styles.helper, { color: colors.secondary }]}>{todos.length} totales · {completed} completadas</Text>
      <View style={styles.inputRow}>
        <TextInput value={text} onChangeText={setText} onSubmitEditing={addTodo} placeholder="Nueva tarea..." placeholderTextColor={colors.secondary} style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} returnKeyType="done" />
        <Pressable onPress={addTodo} style={({ pressed }) => [styles.addButton, { backgroundColor: colors.primary }, pressed && styles.pressed]}>
          <Text style={styles.addButtonText}>Agregar</Text>
        </Pressable>
      </View>
      <View style={styles.filters}>
        {(['all', 'active', 'completed'] as Filter[]).map((item) => (
          <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filter, filter === item && { borderColor: colors.primary }]}>
            <Text style={[styles.filterText, { color: filter === item ? colors.primary : colors.secondary }]}>{{ all: 'Todas', active: 'Activas', completed: 'Completadas' }[item]}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={visibleTodos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={visibleTodos.length === 0 && styles.emptyList}
        ListEmptyComponent={<Text style={[styles.emptyText, { color: colors.secondary }]}>No hay tareas en este filtro.</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => setTodos((current) => current.map((todo) => todo.id === item.id ? { ...todo, completed: !todo.completed } : todo))} onLongPress={() => removeTodo(item)} style={({ pressed }) => [styles.todo, { borderColor: colors.border }, pressed && styles.pressed]}>
            <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: item.completed ? colors.primary : 'transparent' }]}>{item.completed && <Text style={styles.check}>✓</Text>}</View>
            <Text style={[styles.todoText, { color: colors.text }, item.completed && styles.completed]}>{item.title}</Text>
          </Pressable>
        )}
      />
      <Text style={[styles.longPressHint, { color: colors.secondary }]}>Mantené presionada una tarea para eliminarla.</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, app: { flex: 1, width: '100%', maxWidth: 680, alignSelf: 'center', padding: 20 },
  eyebrow: { marginTop: 8, fontFamily: headingBoldFont, fontSize: 11, letterSpacing: 2.2 }, title: { fontFamily: headingBoldFont, fontSize: 31, letterSpacing: -0.5, marginBottom: 18 },
  tabs: { flexDirection: 'row', borderWidth: 1, borderRadius: 14, padding: 4, marginBottom: 16 }, tab: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 10 }, tabText: { fontFamily: headingFont, fontSize: 15, fontWeight: '600' },
  card: { flex: 1, borderWidth: 1, borderRadius: 22, padding: 20 }, todoCard: { paddingBottom: 12 }, rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, sectionTitle: { fontFamily: headingBoldFont, fontSize: 23, letterSpacing: -0.3 }, helper: { fontFamily: bodyFont, fontSize: 14, marginTop: 5 }, themeButton: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 }, bodyText: { fontFamily: bodyFont, fontSize: 14 },
  counterArea: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 180 }, counter: { fontFamily: headingFont, fontSize: 92, lineHeight: 108, fontWeight: '600', fontVariant: ['tabular-nums'] }, actions: { flexDirection: 'row', gap: 12 },
  primaryButton: { flex: 1, minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, primaryButtonText: { color: '#FFFFFF', fontFamily: headingBoldFont, fontSize: 18 }, secondaryButton: { flex: 1, minHeight: 52, borderWidth: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, secondaryButtonText: { fontFamily: headingFont, fontSize: 16 }, disabled: { opacity: 0.42 }, pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
  inputRow: { flexDirection: 'row', gap: 8, marginTop: 18 }, input: { flex: 1, height: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontFamily: bodyFont, fontSize: 16 }, addButton: { height: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 12 }, addButtonText: { color: '#FFFFFF', fontFamily: headingBoldFont }, filters: { flexDirection: 'row', gap: 5, marginVertical: 14 }, filter: { flex: 1, alignItems: 'center', paddingVertical: 8, borderWidth: 1, borderColor: 'transparent', borderRadius: 10 }, filterText: { fontFamily: bodyStrongFont, fontSize: 13 },
  todo: { minHeight: 54, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, gap: 12 }, checkbox: { width: 23, height: 23, borderWidth: 2, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }, check: { color: '#FFFFFF', fontFamily: headingFont, fontWeight: '700' }, todoText: { flex: 1, fontFamily: bodyFont, fontSize: 16 }, completed: { textDecorationLine: 'line-through', opacity: 0.55 }, emptyList: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' }, emptyText: { fontFamily: bodyFont, textAlign: 'center' }, longPressHint: { fontFamily: bodyFont, textAlign: 'center', fontSize: 12, paddingTop: 8 },
});
