import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

// 1. Tipagem: Definimos o formato que esperamos da API
type Champion = {
  id: string;
  name: string;
  title: string;
  image: {
    full: string;
  };
  tags: string[];
};

// Configurações da API
const VERSION = "14.3.1";
const API_URL = `https://ddragon.leagueoflegends.com/cdn/${VERSION}/data/pt_BR/champion.json`;
const IMG_BASE = `https://ddragon.leagueoflegends.com/cdn/${VERSION}/img/champion/`;

export default function App() {
  const [champions, setChampions] = useState<Champion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // ESTADO DA BUSCA: Armazena o texto digitado no TextInput
  const [query, setQuery] = useState("");

  async function load() {
    if (!loading) setRefreshing(true);

    try {
      const res = await fetch(API_URL);
      const json = await res.json();

      // Transforma o Objeto de campeões em um Array para uso no FlatList
      const dataArray = Object.values(json.data) as Champion[];
      
      setChampions(dataArray);
    } catch (error) {
      console.error("Erro na requisição:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // LÓGICA DE FILTRO: Define qual lista será exibida (filtrada ou completa)
  const filteredChampions = query
    ? champions.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase())
      )
    : champions;

  // Renderização do Indicador de Loading
  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#C89B3C" />
        <Text style={styles.muted}>Invocando campeões...</Text>
      </SafeAreaView>
    );
  }

  // Componente de Renderização de cada Card
  const renderChampion = ({ item }: { item: Champion }) => {
    return (
      <View style={styles.card}>
        <Image
          source={{ uri: `${IMG_BASE}${item.image.full}` }}
          style={styles.avatar}
        />
        
        <View style={styles.infoContainer}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>{item.title}</Text>
          
          <View style={styles.tagRow}>
            {item.tags.map((tag) => (
              <View key={tag} style={styles.tagContainer}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  // Renderização Principal (UI)
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>LoL Dex</Text>
      </View>

      {/* INPUT DE BUSCA */}
      <TextInput
        placeholder="Buscar campeão (ex: Jinx)..."
        value={query}
        onChangeText={setQuery}
        style={styles.input}
        placeholderTextColor="#999"
      />

      <FlatList
        data={filteredChampions} // Usa a lista calculada/filtrada
        keyExtractor={(item) => item.id}
        onRefresh={load}
        refreshing={refreshing}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.muted}>Nenhum campeão encontrado.</Text>
          </View>
        }
        renderItem={renderChampion}
      />
    </SafeAreaView>
  );
}

// Estilização
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 20 },
  muted: { color: "#666", fontSize: 16 },
  
  header: {
    padding: 16,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    alignItems: "center"
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
  },

  input: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: "#FFF",
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#DDD",
    elevation: 2, 
    shadowColor: "#000", 
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EEE",
    alignItems: "center",
  },
  
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#C89B3C",
  },
  
  infoContainer: {
    marginLeft: 12,
    flex: 1,
  },
  
  cardTitle: { fontWeight: "bold", fontSize: 18, color: "#333" },
  cardSubtitle: { textTransform: "capitalize", color: "#666", marginBottom: 6 },
  
  tagRow: { flexDirection: "row", gap: 6 },
  tagContainer: {
    backgroundColor: "#EEE",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: { fontSize: 10, color: "#555", fontWeight: "600" },
});