import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

const CATEGORIES = [
  "Business Strategy",
  "Marketing",
  "Tech / Development",
  "Design",
  "Finance & Legal",
  "Team & HR",
];

function TaskForm({ currentUser }) {
  const [title, setTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState("medium"); 
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !assignedTo.trim()) return;

    try {
      await addDoc(collection(db, "tasks"), {
        title: title.trim(),
        description: description.trim(),
        assignedTo: assignedTo.trim(),
        dueDate: dueDate || null,
        category,
        priority: (priority || "medium").toLowerCase(),
        completed: false,
        createdAt: serverTimestamp(),
        createdBy: currentUser.email,
      });

      setTitle("");
      setDescription("");
      setAssignedTo("");
      setDueDate("");
      setCategory(CATEGORIES[0]);
      setPriority("medium");
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white shadow-md p-4 rounded-lg max-w-xl mx-auto"
    >
      <h2 className="text-xl font-semibold mb-4">Add New Task</h2>

      <input
        type="text"
        placeholder="Task Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="border p-2 w-full mb-2 rounded"
      />

      <textarea
        placeholder="Task Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="border p-2 w-full mb-2 rounded"
      />

      <input
        type="text"
        placeholder="Assign To"
        value={assignedTo}
        onChange={(e) => setAssignedTo(e.target.value)}
        className="border p-2 w-full mb-2 rounded"
      />

      <label className="block mb-2">
        Due Date:
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border p-2 w-full rounded mt-1"
        />
      </label>

      <label className="block mb-2">
        Category:
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-2 w-full rounded mt-1"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="block mb-4">
        Priority:
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="border p-2 w-full rounded mt-1"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>

      <button
        type="submit"
        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
      >
        Add Task
      </button>
    </form>
  );
}

export default TaskForm;
