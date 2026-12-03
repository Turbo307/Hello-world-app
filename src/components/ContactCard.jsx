import { View, Text, StyleSheet } from 'react-native';

export default function ContactCard({ nombre, apellido, temaOscuro }) {
  return (
    <View style={[ styles.card, { backgroundColor: temaOscuro ? '#303030' : '#ded0b9' } ]}>
      <Text style={[styles.nameText, { color: temaOscuro ? '#ffffff' : '#342601' }]}>{nombre} {apellido}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderRadius: 8,
    marginVertical: 6,
    width: '100%',
    borderWidth: 1,
    borderColor: '#87693c',
  },
  nameText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
});
