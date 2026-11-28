import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { colors } from "./theme";

/**
 * Uygulamanın tek harita bileşeni.
 *
 * - Android (derlenmiş uygulama): MapLibre + OpenFreeMap. Açık veri (OpenStreetMap), API anahtarı, hesap veya
 *   ödeme gerektirmez; Google Haritalar'a bağımlılık yoktur.
 * - iOS: Apple Haritalar (react-native-maps, anahtarsız).
 * - Expo Go (geliştirme): react-native-maps; MapLibre'nin yerel modülü Expo Go'da bulunmaz.
 *
 * Dışarıya react-native-maps ile aynı iki komutu verir: animateToRegion ve fitToCoordinates.
 */

const USE_MAPLIBRE = Platform.OS === "android" && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

// OpenFreeMap herkese açık sunucusu: kayıt ve anahtar yok, kullanım sınırı yok (atıf haritada gösterilir).
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const zoomFromDelta = (latitudeDelta) => Math.max(3, Math.min(18, Math.log2(360 / Math.max(latitudeDelta, 0.0005))));

function boundsOf(coords) {
  let w = 180;
  let s = 90;
  let e = -180;
  let n = -90;
  for (const c of coords) {
    w = Math.min(w, c.longitude);
    e = Math.max(e, c.longitude);
    s = Math.min(s, c.latitude);
    n = Math.max(n, c.latitude);
  }
  return [w, s, e, n];
}

const MapLibreMap = forwardRef(function MapLibreMap(
  { style, initialRegion, padding, salons, selectedId, renderMarker, onMarkerPress, onMapPress, route },
  ref,
) {
  // Yalnızca derlenmiş Android uygulamasında yüklenir (Expo Go'da yerel modülü yok).
  const ML = require("@maplibre/maplibre-react-native");
  const camera = useRef(null);
  // İşarete dokununca haritaya da dokunma iletilebilir; kartın hemen kapanmasını önler.
  const markerPressedAt = useRef(0);

  useImperativeHandle(ref, () => ({
    animateToRegion(region, duration = 400) {
      camera.current?.flyTo({
        center: [region.longitude, region.latitude],
        zoom: zoomFromDelta(region.latitudeDelta),
        duration,
      });
    },
    fitToCoordinates(coords, options = {}) {
      if (!coords?.length) return;
      camera.current?.fitBounds(boundsOf(coords), {
        padding: options.edgePadding,
        duration: options.animated === false ? 0 : 600,
      });
    },
  }));

  return (
    <ML.Map
      style={style}
      mapStyle={MAP_STYLE}
      contentInset={padding}
      logo={false}
      compass={false}
      attribution
      attributionPosition={{ bottom: (padding?.bottom ?? 0) + 8, left: 8 }}
      onPress={() => {
        if (Date.now() - markerPressedAt.current < 400) return;
        onMapPress?.();
      }}
    >
      <ML.Camera
        ref={camera}
        initialViewState={{
          center: [initialRegion.longitude, initialRegion.latitude],
          zoom: zoomFromDelta(initialRegion.latitudeDelta),
        }}
      />
      <ML.UserLocation />
      {route?.length ? (
        <ML.GeoJSONSource
          id="route"
          data={{
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: route.map((c) => [c.longitude, c.latitude]) },
          }}
        >
          <ML.Layer
            id="route-line"
            type="line"
            paint={{ "line-color": colors.primary, "line-width": 5 }}
            layout={{ "line-cap": "round", "line-join": "round" }}
          />
        </ML.GeoJSONSource>
      ) : null}
      {salons.map((salon) => (
        <ML.Marker
          key={salon.id}
          id={salon.id}
          lngLat={[salon.longitude, salon.latitude]}
          anchor="top"
          offset={[0, -18]}
          onPress={() => {
            markerPressedAt.current = Date.now();
            onMarkerPress(salon);
          }}
        >
          {renderMarker(salon, salon.id === selectedId)}
        </ML.Marker>
      ))}
    </ML.Map>
  );
});

const NativeMap = forwardRef(function NativeMap(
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

const AppMap = forwardRef(function AppMap(props, ref) {
  return USE_MAPLIBRE ? <MapLibreMap ref={ref} {...props} /> : <NativeMap ref={ref} {...props} />;
});

export default AppMap;
