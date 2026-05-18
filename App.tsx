/**
 * BoltEarth RN demo — hosts the full SDK configuration screen (parity with the
 * native BoltEarthSDKDemo `ViewController`).
 *
 * @format
 */

import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import BoltEarthDemoScreen from './BoltEarthDemoScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <BoltEarthDemoScreen />
    </SafeAreaProvider>
  );
}
