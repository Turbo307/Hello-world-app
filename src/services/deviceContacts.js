import { Platform, Linking, PermissionsAndroid } from 'react-native';
import { Contact, ContactField } from 'expo-contacts';
import { PermissionStatus } from 'expo';
import { requestPermissionsAsync } from 'expo-contacts/legacy';

export const permissionMessage = 'Necesitamos acceso a tus contactos para mostrar la agenda de tu teléfono. Sin este permiso no podemos leerla. Puedes activarlo en Ajustes.';

let pendingPermission;
let canAskAgain = true;

async function readAndroidPermission() {
  const readContacts = PermissionsAndroid.PERMISSIONS.READ_CONTACTS;
  const granted = await PermissionsAndroid.check(readContacts);
  if (granted) canAskAgain = true;
  return {
    granted,
    status: granted ? PermissionStatus.GRANTED : PermissionStatus.DENIED,
    canAskAgain,
    expires: /** @type {const} */ ('never'),
  };
}

export async function contactsPermission(request = false) {
  if (Platform.OS !== 'android') {
    throw new Error('Esta app solo admite contactos en Android.');
  }
  // Comprobar no debe esperar a que termine un diálogo de permiso pendiente.
  const permission = await readAndroidPermission();
  if (permission.granted || !request || !permission.canAskAgain) return permission;
  if (pendingPermission) return pendingPermission;
  // Evitar dos solicitudes simultáneas al regresar del diálogo del sistema.
  // Expo gestiona el diálogo con el ciclo de vida de su propia actividad en Expo Go.
  pendingPermission = requestPermissionsAsync().then(async result => {
    canAskAgain = result.canAskAgain;
    return readAndroidPermission();
  }).finally(() => { pendingPermission = undefined; });
  return pendingPermission;
}

export async function openContactSettings() {
  await Linking.openSettings();
}

// La agenda puede devolver varias entradas con el mismo número y distinto formato.
export function uniquePhoneNumbers(phones = []) {
  const seen = new Set();
  return phones.reduce((numbers, phone) => {
    const number = (phone.number || '').trim();
    const key = number.replace(/[\s().-]/g, '');
    if (key && !seen.has(key)) {
      seen.add(key);
      numbers.push(number);
    }
    return numbers;
  }, []).join(', ');
}

export async function readDeviceContacts() {
  const rows = await Contact.getAllDetails([
    ContactField.FULL_NAME, ContactField.GIVEN_NAME, ContactField.FAMILY_NAME,
    ContactField.PHONES, ContactField.EMAILS,
  ]);
  return rows.map(row => ({
    id: row.id,
    nombre: row.givenName || row.fullName || 'Sin nombre',
    apellido: row.familyName || '',
    telefono: uniquePhoneNumbers(row.phones || []),
    correo: (row.emails || []).map(email => email.address?.trim()).filter(Boolean).join(', '),
  })).sort((a, b) => `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`));
}

