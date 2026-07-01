import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function HomeScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>NEXTHIRE</Text>

      <Text style={styles.subtitle}>
        Reclutamiento Inteligente para Empresas
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Login")}
      >
        <Text style={styles.buttonText}>Comenzar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  logo: {
    fontSize: 40,
    color: "#fff",
    fontWeight: "bold",
  },

  subtitle: {
    color: "#fff",
    marginTop: 15,
    fontSize: 18,
    textAlign: "center",
    marginBottom: 50,
  },

  button: {
    backgroundColor: "#fff",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 10,
  },

  buttonText: {
    color: "#2563EB",
    fontSize: 18,
    fontWeight: "bold",
  },
});