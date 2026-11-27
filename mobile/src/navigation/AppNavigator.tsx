import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text } from "react-native";

import WorldMapScreen from "../screens/WorldMapScreen";
import RankingsScreen from "../screens/RankingsScreen";
import CountryDetailScreen from "../screens/CountryDetailScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MapStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#0f0f23" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="WorldMap" component={WorldMapScreen} options={{ title: "World Map" }} />
      <Stack.Screen
        name="CountryDetail"
        component={CountryDetailScreen}
        options={({ route }: any) => ({ title: route.params?.countryName ?? "Country" })}
      />
    </Stack.Navigator>
  );
}

function RankingsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#0f0f23" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="Rankings" component={RankingsScreen} options={{ title: "Rankings" }} />
      <Stack.Screen
        name="CountryDetail"
        component={CountryDetailScreen}
        options={({ route }: any) => ({ title: route.params?.countryName ?? "Country" })}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: { backgroundColor: "#0f0f23", borderTopColor: "#1e1e3f" },
          tabBarActiveTintColor: "#4f46e5",
          tabBarInactiveTintColor: "#666",
        }}
      >
        <Tab.Screen
          name="MapTab"
          component={MapStack}
          options={{
            tabBarLabel: "Map",
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🌍</Text>,
          }}
        />
        <Tab.Screen
          name="RankingsTab"
          component={RankingsStack}
          options={{
            tabBarLabel: "Rankings",
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📊</Text>,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
