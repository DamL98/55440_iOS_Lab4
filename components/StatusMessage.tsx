import { StyleSheet, Text, View } from "react-native";

type StatusMessageProps = {
  title: string;
  message?: string;
};

export function StatusMessage({ title, message }: StatusMessageProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4b5563",
  },
});
