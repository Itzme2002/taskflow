import React, { useEffect, useState } from "react";
import TaskForm from "./TaskForm";
import TaskList from "./TaskList";
import TaskChart from "./TaskChart";
import Auth from "./Auth";
import OneSignalInit from "./OneSignalInit";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Show login/signup if not logged in
  if (!user) return <Auth user={user} setUser={setUser} />;

  // Main dashboard
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <OneSignalInit /> {/* initialize notifications */}
      <h1 className="text-3xl font-bold text-center mb-6">
        Entrepreneur Task Manager
      </h1>
      <TaskForm currentUser={user} />
      <TaskList currentUser={user} />
      <TaskChart />
    </div>
  );
}

export default App;
