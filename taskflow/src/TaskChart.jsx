import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

function TaskChart() {
  const [data, setData] = useState([
    { name: "Pending", value: 0 },
    { name: "Completed", value: 0 },
  ]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "tasks"), (snap) => {
      let pending = 0;
      let completed = 0;
      snap.docs.forEach((d) => {
        const t = d.data();
        if (t.completed) completed++;
        else pending++;
      });
      setData([{ name: "Pending", value: pending }, { name: "Completed", value: completed }]);
    });
    return () => unsub();
  }, []);

  const COLORS = ["#facc15", "#4ade80"];

  return (
    <div className="mt-6 bg-white shadow-md p-4 rounded-lg max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4 text-center">Task Progress Overview</h2>
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default TaskChart;
