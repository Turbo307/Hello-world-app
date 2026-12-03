import { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ContactDetailScreen from './src/screens/ContactDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function InicioStack({ temaOscuro }) {
  return <Stack.Navigator screenOptions={{
    headerStyle: { backgroundColor: temaOscuro ? '#1c1c1c' : '#ffeccd' },
    headerTintColor: temaOscuro ? '#ffffff' : '#87693c',
  }}>
    <Stack.Screen name="ListaContactos" options={{ title: 'Lista de Contactos' }}>
      {props => <HomeScreen {...props} temaOscuro={temaOscuro} />}
    </Stack.Screen>
    <Stack.Screen name="DetalleContacto" options={{ title: 'Detalle del contacto' }}>
      {props => <ContactDetailScreen {...props} temaOscuro={temaOscuro} />}
    </Stack.Screen>
  </Stack.Navigator>;
}

export default function App() {
  const [temaOscuro, setTemaOscuro] = useState(false);
  return <GestureHandlerRootView style={{ flex: 1 }}>
    <NavigationContainer>
      <Tab.Navigator screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: temaOscuro ? '#1c1c1c' : '#ffeccd' },
        headerTintColor: temaOscuro ? '#ffffff' : '#87693c',
        tabBarStyle: { backgroundColor: temaOscuro ? '#1c1c1c' : '#ffeccd' },
        tabBarActiveTintColor: '#48ca64',
        tabBarInactiveTintColor: temaOscuro ? '#bbbbbb' : '#342601',
        tabBarIcon: ({ color, size }) => <Ionicons name={route.name === 'Inicio' ? 'home-outline' : 'settings-outline'} color={color} size={size} />,
      })}>
        <Tab.Screen name="Inicio" options={{ headerShown: false }}>
          {() => <InicioStack temaOscuro={temaOscuro} />}
        </Tab.Screen>

      </Tab.Navigator>
    </NavigationContainer>
  </GestureHandlerRootView>;
}
