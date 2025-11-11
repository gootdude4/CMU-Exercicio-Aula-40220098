import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  TextInput,
  Pressable,
  Text,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import MapView, { Marker } from "react-native-maps";

const API_KEY = "ef39e798f988c5652380d2d008ddb9cd";
interface CityLocation {
  latitude: number;
  longitude: number;
  name: string;
  country: string;
  temp?: number;
  icon?: string;
  description?: string;
}

interface Attraction {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export default function App() {
  const [city, setCity] = useState<string>("");
  const [location, setLocation] = useState<CityLocation | null>(null);
  const [attractions, setAttractions] = useState<Attraction[]>([]);

  // Carregar JSON das atrações
  useEffect(() => {
    try {
      const data: Attraction[] = require("../../assets/attractions.json");
      setAttractions(data);
    } catch (err) {
      console.error("Erro ao carregar atrações:", err);
    }
  }, []);

  // Buscar cidade + clima
  const fetchCityLocation = async () => {
    if (!city.trim()) {
      Alert.alert("Erro", "Escreve uma cidade.");
      return;
    }

    try {
      // Buscar coordenadas da cidade
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
          city
        )}&limit=1&appid=${API_KEY}`
      );
      const geoData = await geoRes.json();

      if (!geoData || geoData.length === 0) {
        Alert.alert("Cidade não encontrada");
        return;
      }

      const { lat, lon, name, country } = geoData[0];

      // Buscar clima da cidade
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
      );
      const weather = await weatherRes.json();

      setLocation({
        latitude: lat,
        longitude: lon,
        name,
        country,
        temp: weather.main.temp,
        icon: weather.weather[0].icon,
        description: weather.weather[0].description,
      });
    } catch (err) {
      console.error(err);
      Alert.alert("Erro ao buscar cidade");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>WeatherMap 🌍</Text>

      <View style={styles.searchCard}>
        <TextInput
          style={styles.input}
          placeholder="Pesquisar cidade..."
          placeholderTextColor="#999"
          value={city}
          onChangeText={setCity}
        />

        <Pressable style={styles.button} onPress={fetchCityLocation}>
          <Text style={styles.buttonText}>Pesquisar</Text>
        </Pressable>
      </View>

      <MapView
        style={{ flex: 1 }}
        region={
          location
            ? {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.1,
                longitudeDelta: 0.1,
              }
            : {
                latitude: 38.7223,
                longitude: -9.1393,
                latitudeDelta: 0.2,
                longitudeDelta: 0.2,
              }
        }
      >
        {/* Marker da cidade */}
        {location && (
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            title={`${location.name} (${location.country})`}
            description={`Temperatura: ${location.temp}°C`}
          >
            <View style={{ alignItems: "center" }}>
              {location.icon && (
                <Image
                  source={{
                    uri: `https://openweathermap.org/img/wn/${location.icon}@2x.png`,
                  }}
                  style={{ width: 40, height: 40 }}
                />
              )}
            </View>
          </Marker>
        )}

        {/* Markers das atrações */}
        {attractions.map((a) => (
          <Marker
            key={a.id}
            coordinate={{ latitude: a.latitude, longitude: a.longitude }}
            pinColor="blue"
            title={a.name}
          />
        ))}
      </MapView>

      {/* Card de informações da cidade */}
      {location && (
        <View style={styles.infoCard}>
          <Text style={styles.cityName}>
            {location.name}, {location.country}
          </Text>
          <View style={styles.weatherRow}>
            {location.icon && (
              <Image
                source={{
                  uri: `https://openweathermap.org/img/wn/${location.icon}@2x.png`,
                }}
                style={{ width: 50, height: 50 }}
              />
            )}
            <View>
              <Text style={styles.temp}>{location.temp}°C</Text>
              <Text style={styles.description}>
                {location.description?.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F4F7" },
  title: {
    textAlign: "center",
    fontSize: 28,
    fontWeight: "700",
    paddingVertical: 16,
    color: "#2D4B8E",
  },
  searchCard: {
    padding: 15,
    marginHorizontal: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    marginBottom: 10,
  },
  input: {
    height: 50,
    backgroundColor: "#F1F1F1",
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#2D4B8E",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "600" },

  infoCard: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  cityName: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
    color: "#2D4B8E",
  },
  weatherRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  temp: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
  },
  description: {
    fontSize: 16,
    color: "#666",
  },
});