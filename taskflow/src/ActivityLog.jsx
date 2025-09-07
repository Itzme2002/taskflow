// src/ActivityLog.jsx
import React, { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "./firebase";

function ActivityLog() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const logsRef = collection(db, "activityLogs");
    const q = query(logsRef, orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLogs(data);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="mt-6 border-t pt-4">
      <h2 className="text-lg font-bold mb-2">Activity Log</h2>
      <ul className="space-y-1 text-sm">
        {logs.map((log) => (
          <li key={log.id} className="border-b pb-1">
            {log.message}{" "}
            <span className="text-gray-500 text-xs">
              {log.createdAt?.toDate().toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ActivityLog;
