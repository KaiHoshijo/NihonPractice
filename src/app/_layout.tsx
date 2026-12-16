import { SQLiteProvider } from 'expo-sqlite';
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <SQLiteProvider
      databaseName="jlpt.db"
      assetSource={{ assetId: require('../../assets/openjlpt.db') }}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="explain/[pattern]" options={{ headerShown: false }} />
      </Stack>
    </SQLiteProvider>
  )
}
