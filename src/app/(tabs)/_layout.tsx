import { SQLiteProvider } from 'expo-sqlite';
import { NativeTabs } from 'expo-router/native-tabs';
import { StyleSheet, View } from 'react-native';

export default function TableLayout() {
  return (
    <SQLiteProvider
      databaseName="jlpt.db"
      assetSource={{ assetId: require('../../../assets/openjlpt.db') }}>
      <View style={styles.container}>
        <NativeTabs>
          <NativeTabs.Trigger name="index">
            <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon sf="house" md="home" />
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="learn">
            <NativeTabs.Trigger.Label>Learn</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon sf="book" md="book" />
          </NativeTabs.Trigger>
        </NativeTabs>
      </View>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
