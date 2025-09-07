import React, { useState, useEffect, useRef } from "react"; 
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import CommentSection from "./CommentSection";
import { sendTaskNotification } from "./NotificationService";

const CATEGORIES = [
  "Business Strategy",
  "Marketing",
  "Tech / Development",
  "Design",
  "Finance & Legal",
  "Team & HR",
];

function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterDue, setFilterDue] = useState("all");
  const [activityLog, setActivityLog] = useState([]);
  const initialLoadRef = useRef(true);

  const filteredTasks = tasks.filter((task) => {
    if (filterPriority !== "all" && (task.priority || "").toLowerCase() !== filterPriority.toLowerCase()) return false;
    if (filterCategory !== "all" && (task.category || "").toLowerCase() !== filterCategory.toLowerCase()) return false;
    if (filterDue === "today") {
      const today = new Date().toISOString().split("T")[0];
      if ((task.dueDate || "").split("T")[0] !== today) return false;
    }
    return true;
  });

  // Notifications every 3 hours
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const hour = now.getHours();

      if (hour >= 6 && hour <= 21) {
        filteredTasks.forEach((task) => {
          if (!task.completed) sendTaskNotification(task);
        });
      }
    }, 3 * 60 * 60 * 1000); // 3 hours

    return () => clearInterval(interval);
  }, [filteredTasks]);

  // Fetch tasks from Firestore
  useEffect(() => {
    const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

      if (initialLoadRef.current) {
        setTasks(docs);
        initialLoadRef.current = false;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        const data = change.doc.data();
        const title = data.title || "Untitled";
        if (change.type === "added") addLog(`Task "${title}" was added`);
        else if (change.type === "modified") addLog(`Task "${title}" was updated`);
        else if (change.type === "removed") addLog(`Task "${title}" was removed`);
      });

      setTasks(docs);
    });

    return () => unsubscribe();
  }, []);

  const addLog = (message) => {
    const ts = new Date().toLocaleString();
    setActivityLog((prev) => [`${ts} - ${message}`, ...prev].slice(0, 200));
  };

  const toggleComplete = async (task) => {
    try {
      const ref = doc(db, "tasks", task.id);
      await updateDoc(ref, { completed: !task.completed });
      addLog(`Task "${task.title}" marked ${!task.completed ? "complete" : "incomplete"}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Are you sure you want to delete "${task.title}"?`)) return;
    try {
      await deleteDoc(doc(db, "tasks", task.id));
      addLog(`Task "${task.title}" deleted`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="mt-6 max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-2">Task List</h2>

      {/* Filters */}
      <div className="flex gap-4 mb-4 flex-wrap">
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="border p-2 rounded">
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="border p-2 rounded">
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select value={filterDue} onChange={(e) => setFilterDue(e.target.value)} className="border p-2 rounded">
          <option value="all">All Dates</option>
          <option value="today">Due Today</option>
        </select>

        <button onClick={() => { setFilterPriority("all"); setFilterCategory("all"); setFilterDue("all"); }} className="ml-auto bg-gray-200 px-3 py-1 rounded">
          Reset Filters
        </button>
      </div>

      {/* Task List */}
      <ul className="space-y-4">
        {filteredTasks.length === 0 ? (
          <li className="text-gray-500">No tasks match the selected filters.</li>
        ) : (
          filteredTasks.map((task) => (
            <li key={task.id} className="bg-white p-4 rounded shadow">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={!!task.completed} onChange={() => toggleComplete(task)} className="mr-2"/>
                    <div>
                      <div className="text-lg font-semibold">{task.title}</div>
                      <div className="text-sm text-gray-600">{task.description}</div>
                      <div className="text-sm mt-1">
                        <span className="italic">{task.assignedTo}</span>
                        {" • "} Due: {task.dueDate || "—"} • Category: {task.category || "—"} • 
                        Priority: <span className={`px-2 py-0.5 text-xs rounded text-white ${
                          (task.priority || "").toLowerCase() === "high" ? "bg-red-500" :
                          (task.priority || "").toLowerCase() === "medium" ? "bg-yellow-500 text-black" : "bg-green-500"
                        }`}>{(task.priority || "medium").replace(/^./, s => s.toUpperCase())}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button onClick={() => handleDelete(task)} className="bg-red-500 text-white px-3 py-1 rounded">Delete</button>
                </div>
              </div>

              <div className="mt-3">
                <CommentSection taskId={task.id} logAction={addLog} taskTitle={task.title} />
              </div>
            </li>
          ))
        )}
      </ul>

      {/* Activity Log */}
      <div className="mt-6">
        <h3 className="text-lg font-bold mb-2">Activity Log</h3>
        <div className="border rounded p-3 bg-gray-50 max-h-56 overflow-y-auto">
          <ul className="text-sm space-y-1">
            {activityLog.length === 0 ? (
              <li className="text-gray-500">No recent activity.</li>
            ) : (
              activityLog.map((line, i) => <li key={i}>{line}</li>)
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default TaskList;
