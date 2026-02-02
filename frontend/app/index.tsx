import { Redirect } from 'expo-router';

export default function RootIndex() {
  // Direct entry point - the AuthContext will handle redirection logic
  return <Redirect href="/(tabs)" />;
}
