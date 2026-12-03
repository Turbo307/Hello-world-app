import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, FlatList, Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import SwipeableContactRow from '../components/SwipeableContactRow';
import { contactsPermission, openContactSettings, permissionMessage, readDeviceContacts } from '../services/deviceContacts';

export default function HomeScreen({ temaOscuro, navigation }) {
  const [contacts, setContacts] = useState(/** @type {Awaited<ReturnType<typeof readDeviceContacts>>} */ ([]));
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [permission, setPermission] = useState(/** @type {import('expo-contacts').ContactsPermissionResponse | null} */ (null));
  const requested = useRef(false);
  const generation = useRef(0);
  const returningFromSettings = useRef(false);
  const permissionRequestPending = useRef(false);
  const focused = useRef(false);
  const color = temaOscuro ? '#ffffff' : '#342601';

  const loadContacts = useCallback(async (request = false) => {
    const current = ++generation.current;
    try {
      setCargando(true);
      setError('');
      let access;
      try {
        if (request) permissionRequestPending.current = true;
        access = await contactsPermission(request);
      } finally {
        if (request) permissionRequestPending.current = false;
      }
      if (current !== generation.current) {
        // El foco pudo comprobar el permiso antes de que Android entregara el resultado.
        if (request && focused.current) void loadContacts(false);
        return;
      }
      setPermission(access);
      if (!access.granted) {
        setContacts([]);
        setError(permissionMessage);
        return;
      }
      const rows = await readDeviceContacts();
      if (current === generation.current) setContacts(rows);
    } catch (err) {
      if (current === generation.current) {
        setContacts([]);
        setError(err instanceof Error ? err.message : 'No se pudieron leer los contactos del dispositivo.');
      }
    } finally {
      if (current === generation.current) setCargando(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    const initial = !requested.current;
    requested.current = true;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        returningFromSettings.current = false;
        void loadContacts(false);
      }
    });
    // En Android el foco puede regresar sin un cambio de AppState.
    const focusSubscription = Platform.OS === 'android' ? AppState.addEventListener('focus', () => {
      if (returningFromSettings.current || permissionRequestPending.current) {
        returningFromSettings.current = false;
        void loadContacts(false);
      }
    }) : undefined;
    void loadContacts(initial);
    return () => { focused.current = false; subscription.remove(); focusSubscription?.remove(); generation.current += 1; };
  }, [loadContacts]));

  const abrirAjustes = async () => {
    try {
      returningFromSettings.current = true;
      await openContactSettings();
    } catch {
      returningFromSettings.current = false;
      Alert.alert('Error', 'No se pudieron abrir los Ajustes. Abre los permisos de esta app manualmente.');
    }
  };

  const filtered = contacts.filter(contact =>
    `${contact.nombre} ${contact.apellido} ${contact.telefono}`.toLowerCase().includes(busqueda.trim().toLowerCase())
  );
  return (
    <View style={[styles.container, { backgroundColor: temaOscuro ? '#1c1c1c' : '#ffeccd' }]}>
      <Image source={require('../assets/libro.png')} style={styles.logoImage} resizeMode="contain" />
      <TextInput style={[styles.input, { color }]} placeholder="Buscar contacto..." placeholderTextColor={temaOscuro ? '#bbbbbb' : '#666666'} value={busqueda} onChangeText={setBusqueda} />
      {cargando && <ActivityIndicator size="large" color="#48ca64" />}
      {!!error && <View accessibilityLiveRegion="polite"><Text style={{ color }}>{error}</Text>
        <View style={styles.permissionActions}>
          <Pressable accessibilityRole="button" style={[styles.permissionButton, styles.retryButton]} onPress={() => loadContacts(true)}><Text style={styles.buttonText}>Reintentar</Text></Pressable>
          {(!permission || !permission.granted) && <Pressable accessibilityRole="button" style={[styles.permissionButton, styles.settingsButton]} onPress={abrirAjustes}><Text style={styles.buttonText}>Abrir Ajustes</Text></Pressable>}
        </View>
      </View>}
      {!cargando && !error && <Text style={{ color }}>Contactos encontrados: {filtered.length}</Text>}
      <FlatList data={error || cargando ? [] : filtered} keyExtractor={item => item.id} contentContainerStyle={styles.list}
        ListEmptyComponent={!cargando && !error ? <Text style={{ color }}>{contacts.length ? 'No hay coincidencias.' : 'No hay contactos disponibles en tu agenda.'}</Text> : undefined}
        renderItem={({ item }) => <SwipeableContactRow contact={item} temaOscuro={temaOscuro} onOpenDetail={() => navigation.navigate('DetalleContacto', { contacto: item })} />} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  logoImage: { width: 100, height: 80, marginBottom: 20, alignSelf: 'center' },
  input: { height: 50, borderWidth: 1, borderColor: '#87693c', borderRadius: 8, paddingHorizontal: 12, marginBottom: 15 },
  list: { paddingBottom: 20 },
  permissionActions: { gap: 12, marginVertical: 16 },
  permissionButton: { minHeight: 48, padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  retryButton: { backgroundColor: '#276b38' },
  settingsButton: { backgroundColor: '#87693c' },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
