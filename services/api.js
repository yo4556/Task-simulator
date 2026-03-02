// Récupération de l'IP dans le .env à la racine du projet (IP à modifier)
const IP = process.env.EXPO_PUBLIC_DEV_MACHINE_IP;
const API_BASE_URL = `http://${IP}:3000`;

export const taskService = {
  getTasks: async (afterDate) => {
    try {
      const url = afterDate
        ? `${API_BASE_URL}/tasks?after=${afterDate}`
        : `${API_BASE_URL}/tasks`;

      const response = await fetch(url);
      if (!response.ok) throw new Error("Erreur réseau");
      return await response.json();
    } catch (error) {
      console.error("Erreur lors du fetch des tâches:", error);
      throw error;
    }
  },

  // Déclenche le simulateur de tâches
  simulate: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/simulate`, {
        method: "POST",
      });
      return await response.json();
    } catch (error) {
      console.error("Erreur simulateur:", error);
    }
  },
};
