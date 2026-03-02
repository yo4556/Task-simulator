import { Link } from "expo-router";
import { StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Text } from "@react-navigation/elements";

export default function ModalScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={[styles.titleText]}>
        Task Simulator
      </ThemedText>
      <ThemedText>
        By <Text style={[styles.Text]}>Yoan DELOUSTAL</Text>
      </ThemedText>
      <Link href="/" dismissTo asChild>
        <ThemedText type="link" style={styles.link}>
          Direction : le simulateur de tâches
        </ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  titleText: {
    textAlign: "center",
    padding: 20,
  },
  Text: {
    textDecorationLine: "underline",
    fontStyle: "italic",
    fontSize: 20,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
    color: "#ff00aa",
  },
});
