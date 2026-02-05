import React from "react";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { View, StyleSheet, Text } from "react-native";

export interface MapScreenProps {
  latitude: number;
  longitude: number;
  title?: string;
  description?: string;
  latitudeDelta?: number;
  longitudeDelta?: number;
  provider?: typeof PROVIDER_GOOGLE | undefined;
}

export default function MapScreen({
  latitude,
  longitude,
  title = "My point",
  description,
  latitudeDelta = 0.01,
  longitudeDelta = 0.01,
  provider = PROVIDER_GOOGLE,
}: MapScreenProps) {
  const region = {
    latitude,
    longitude,
    latitudeDelta,
    longitudeDelta,
  };

  console.log("map component");

  return (
    <View style={styles.container}>
      <MapView provider={provider} style={[styles.map]} initialRegion={region}>
        <Marker
          coordinate={{ latitude, longitude }}
          title={title}
          description={description ?? `Lat: ${latitude}, Lng: ${longitude}`}
        />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 9,
  },
  map: {
    height: 200,
    borderRadius: 12
  },
});
