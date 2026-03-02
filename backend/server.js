const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Connexion à MongoDB
mongoose
  .connect("mongodb://localhost:27017/task_simulator")
  .then(() => console.log("Connecté à MongoDB"))
  .catch((err) => console.error("Erreur de connexion:", err));

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  status: {
    type: String,
    enum: ["todo", "in_progress", "done"],
    default: "todo",
  },
  createdAt: { type: Date, default: Date.now },
});

taskSchema.index({ createdAt: 1 });

const Task = mongoose.model("Task", taskSchema);

app.get("/tasks", async (req, res) => {
  try {
    const { after } = req.query;
    let query = {};

    if (after) {
      query.createdAt = { $gt: new Date(after) };
    }

    const tasks = await Task.find(query).sort({ createdAt: 1 }).limit(20);

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

let simulationInterval = null;

app.post("/simulate", async (req, res) => {
  if (simulationInterval) {
    return res.status(409).json({ message: "Simulation déjà en cours" });
  }

  res.status(202).json({ message: "Start Simulation" });

  let count = 0;

  simulationInterval = setInterval(async () => {
    if (count >= 10) {
      clearInterval(simulationInterval);
      simulationInterval = null;
      console.log("Simulation terminée");
      return;
    }

    const newTask = new Task({
      title: `Tâche simulée #${count + 1}`,
      status: ["todo", "in_progress", "done"][Math.floor(Math.random() * 3)],
      createdAt: new Date(),
    });

    await newTask.save();
    console.log(`Tâche ${count + 1} créée`);
    count++;
  }, 5000);
});

const PORT = 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
