import React, { forwardRef } from "react";
import { colors } from "./theme";

/** Uygulamanın harita bileşeni (react-native-maps): Android'de Google Maps, iOS'ta Apple Haritalar. */

const AppMap = forwardRef(function AppMap(
  { style, initialRegion, padding, salons, selectedId, renderMarker, onMarkerPress, onMapPress, route, tracksMarkers },
  ref,
) {
  const { default: MapView, Marker, Polyline } = require("react-native-maps");
  return (
    <MapView
      ref={ref}
      style={style}
      initialRegion={initialRegion}
      showsUserLocation
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      showsPointsOfInterest={false}
      mapPadding={padding}
      onPress={(e) => {
        // Android'de işarete dokunmak haritaya da "marker-press" olarak iletilir; kartı kapatma.
        if (e.nativeEvent?.action === "marker-press") return;
        onMapPress?.();
      }}
    >
      {salons.map((salon) => {
        const isSel = salon.id === selectedId;
        return (
          <Marker
            key={salon.id}
            coordinate={{ latitude: salon.latitude, longitude: salon.longitude }}
            onPress={(e) => {
              e.stopPropagation?.();
              onMarkerPress(salon);
            }}
            anchor={{ x: 0.5, y: 0.32 }}
            tracksViewChanges={tracksMarkers}
            zIndex={isSel ? 10 : 1}
            accessibilityLabel={salon.name}
          >
            {renderMarker(salon, isSel)}
          </Marker>
        );
      })}
      {route?.length ? <Polyline coordinates={route} strokeColor={colors.primary} strokeWidth={5} /> : null}
    </MapView>
  );
});

export default AppMap;
