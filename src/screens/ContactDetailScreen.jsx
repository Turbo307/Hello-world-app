import { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';

const single = value => (Array.isArray(value) ? value[0] : value) || '';

export default function ContactDetailScreen({ route, temaOscuro }) {
  const params = route.params?.contacto || {};
  const correo = single(params.correo).trim();
  const nombre = `${single(params.nombre)} ${single(params.apellido)}`.trim();
  const [toast, setToast] = useState(false);
  const timer = useRef(/** @type {ReturnType<typeof setTimeout> | undefined} */ (undefined));
  const active = useRef(false);
  const copying = useRef(false);
  const color = temaOscuro ? '#ffffff' : '#342601';

  useFocusEffect(useCallback(() => {
    active.current = true;
    return () => {
      active.current = false;
      clearTimeout(timer.current);
      setToast(false);
    };
  }, []));

  const copiarCorreo = async () => {
    if (!correo || copying.current) return;
    copying.current = true;
    try {
      const copied = await Clipboard.setStringAsync(correo);
      if (!copied) throw new Error('No se pudo copiar el correo.');
      if (!active.current) return;
      clearTimeout(timer.current);
      setToast(true);
      AccessibilityInfo.announceForAccessibility('Correo copiado');
      timer.current = setTimeout(() => setToast(false), 2500);
    } catch {
      if (active.current) Alert.alert('Error', 'No se pudo copiar el correo. Inténtalo de nuevo.');
    } finally { copying.current = false; }
  };

  return <View style={[styles.container, { backgroundColor: temaOscuro ? '#1c1c1c' : '#ffeccd' }]}>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.name, { color }]}>{nombre || 'Sin nombre'}</Text>
      <Text selectable style={[styles.field, { color }]}>Teléfono: {single(params.telefono) || 'Sin teléfono'}</Text>
      <Text selectable style={[styles.field, { color }]}>Correo: {correo || 'Sin correo'}</Text>
      <Button title="Copiar correo" color="#276b38" onPress={copiarCorreo} disabled={!correo} />
    </ScrollView>
    {toast && <View pointerEvents="none" style={styles.toast}><Text style={styles.toastText}>Correo copiado</Text></View>}
  </View>;
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24 },
  name: { fontSize: 26, fontWeight: 'bold', marginBottom: 24 },
  field: { fontSize: 17, marginBottom: 20 },
  toast: { position: 'absolute', bottom: 120, alignSelf: 'center', backgroundColor: '#303030', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 24 },
  toastText: { color: '#ffffff', fontSize: 16 },
});
