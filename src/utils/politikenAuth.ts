import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_LOGGED_IN = 'politiken_logged_in';

export async function markPolitikenLoggedIn(): Promise<void> {
  await AsyncStorage.setItem(KEY_LOGGED_IN, 'true');
}

export async function isPolitikenLoggedIn(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEY_LOGGED_IN);
  return val === 'true';
}

export async function logoutPolitiken(): Promise<void> {
  await AsyncStorage.removeItem(KEY_LOGGED_IN);
}
