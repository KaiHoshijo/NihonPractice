import { NativeTabs } from 'expo-router/native-tabs';

export default function TableLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="home" md="home" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
