import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { taskService } from "../../services/api";

interface Task {
  _id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  createdAt: string;
} // Utilisation d'interface pour améliorer le code plutôt que any

export default function TaskListScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const lastDate = useRef<string | null>(null);
  const isFetching = useRef(false);

  const loadTasks = useCallback(async () => {
    if (isFetching.current) return;

    try {
      isFetching.current = true;
      const freshTasks = await taskService.getTasks(lastDate.current);

      // Mis a jour si nouvelles tâches reçues
      if (freshTasks && freshTasks.length > 0) {
        const mostRecentDate = freshTasks.reduce(
          (latest: string, t: Task) =>
            new Date(t.createdAt) > new Date(latest) ? t.createdAt : latest,
          freshTasks[0].createdAt,
        );

        lastDate.current = mostRecentDate;

        setTasks((prev) => {
          const existingIds = new Set(prev.map((t) => t._id));
          const uniqueNewTasks = freshTasks.filter(
            (t: Task) => !existingIds.has(t._id),
          );

          if (uniqueNewTasks.length === 0) return prev;

          return [...uniqueNewTasks, ...prev];
        });
      }
    } catch (error) {
      console.error("Erreur lors du chargement des tâches :", error);
    } finally {
      isFetching.current = false;
      setLoading(false);
    }
  }, []);

  // UseMemo pour ne pas recalculer le tri à chaque fois
  const sortedTasks = useMemo(() => {
    return [...tasks].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [tasks]);

  useEffect(() => {
    setLoading(true);
    loadTasks();
    const timer = setInterval(loadTasks, 5000);
    return () => clearInterval(timer);
  }, [loadTasks]);

  const renderItem = ({ item }: { item: Task }) => (
    <View style={[styles.card, styles[item.status]]}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.statusText}>{item.status.replace("_", " ")}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading && tasks.length === 0 ? (
        <ActivityIndicator size="large" color="#4db5ff" />
      ) : (
        <FlatList
          data={sortedTasks}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => taskService.simulate()} // Appel de la fonction simulate
        >
          <Text style={styles.btnText}>Simuler des ajouts</Text>
        </TouchableOpacity>

        <View style={styles.legend}>
          <Text style={[styles.legendItem, { color: "#BFC6C4" }]}>Todo</Text>
          <Text style={[styles.legendItem, { color: "#4db5ff" }]}>
            In Progress
          </Text>
          <Text style={[styles.legendItem, { color: "#96f75a" }]}>Done</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50, backgroundColor: "#000" },
  footer: { borderTopWidth: 1, borderTopColor: "#333", paddingTop: 10 },
  btn: {
    backgroundColor: "#b40000",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  btnText: { color: "#fff", fontWeight: "bold" },
  card: { padding: 15, borderRadius: 8, marginBottom: 10, borderLeftWidth: 10 },
  title: { fontWeight: "bold", color: "#000", fontSize: 16 },
  statusText: { fontSize: 12, color: "#333", marginTop: 4 },
  todo: { backgroundColor: "#BFC6C4", borderLeftColor: "#7f8c8d" },
  in_progress: { backgroundColor: "#4db5ff", borderLeftColor: "#0984e3" },
  done: { backgroundColor: "#96f75a", borderLeftColor: "#27ae60" },
  legend: { flexDirection: "row", justifyContent: "space-around" },
  legendItem: { fontSize: 12, fontWeight: "600" },
});
