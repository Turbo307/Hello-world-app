import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native-gesture-handler';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import * as Haptics from 'expo-haptics';
import ContactCard from './ContactCard';

export default function SwipeableContactRow({ contact, temaOscuro, onOpenDetail }) {
  const [deleteButtonWidth, setDeleteButtonWidth] = useState(0);
  const swipe = useRef(/** @type {import('react-native-gesture-handler/ReanimatedSwipeable').SwipeableMethods | null} */ (null));
  const openDetail = () => {
    swipe.current?.close();

    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onOpenDetail();
  };
  const showDeleteWarning = () => {
    swipe.current?.close();
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Alert.alert('No puedes borrar contactos');
  };
  return <View style={styles.row}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Borrar a ${contact.nombre}`} style={styles.deleteAction} onLayout={event => setDeleteButtonWidth(event.nativeEvent.layout.width)} onPress={showDeleteWarning}>
      <Text style={styles.actionText}>Borrar</Text>
    </Pressable>
    <ReanimatedSwipeable ref={swipe} containerStyle={styles.swipeable} friction={2} leftThreshold={45} overshootLeft={false} overshootRight={false}
    renderLeftActions={() => <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalle de ${contact.nombre}`} style={styles.action} onPress={openDetail}>
      <Text style={styles.actionText}>Ver detalle</Text>
    </Pressable>}>
    <View accessible accessibilityLabel={`${contact.nombre} ${contact.apellido}. Teléfono: ${contact.telefono || 'Sin teléfono'}. Correo: ${contact.correo || 'Sin correo'}`} accessibilityHint="Desliza a la derecha para ver el detalle" accessibilityActions={[{ name: 'verDetalle', label: 'Ver detalle' }]} onAccessibilityAction={event => {
      if (event.nativeEvent.actionName === 'verDetalle') openDetail();
    }}>
      <ContactCard {...contact} temaOscuro={temaOscuro} />
    </View>
    </ReanimatedSwipeable>
    <View pointerEvents="none" style={{ width: deleteButtonWidth, marginLeft: 8 }} />
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  swipeable: { flex: 1, minWidth: 0 },
  action: { width: 110, backgroundColor: '#276b38', justifyContent: 'center', alignItems: 'center', marginVertical: 6, borderRadius: 8 },
  deleteAction: { backgroundColor: '#c62828', minHeight: 48, paddingHorizontal: 12, marginRight: 8, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  actionText: { color: '#ffffff', fontWeight: '600', fontSize: 16 },
});
