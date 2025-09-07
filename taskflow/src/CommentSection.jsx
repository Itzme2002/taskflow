import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "./firebase";

function CommentSection({ taskId, logAction, taskTitle }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const commentsRef = collection(db, "tasks", taskId, "comments");
    const q = query(commentsRef, orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [taskId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    const txt = (newComment || "").trim();
    if (!txt) return;
    try {
      const commentsRef = collection(db, "tasks", taskId, "comments");
      await addDoc(commentsRef, { text: txt, createdAt: serverTimestamp() });
      logAction(`Comment added on "${taskTitle}"`);
      setNewComment("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (id) => {
    try {
      await deleteDoc(doc(db, "tasks", taskId, "comments", id));
      logAction(`Comment removed from "${taskTitle}"`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="mt-2">
      <h4 className="font-semibold text-sm">Comments</h4>
      <ul className="mt-2 space-y-1">
        {comments.length === 0 && <li className="text-sm text-gray-500">No comments yet.</li>}
        {comments.map((c) => (
          <li key={c.id} className="flex justify-between items-center bg-gray-100 p-2 rounded text-sm">
            <span>{c.text}</span>
            <button onClick={() => handleDeleteComment(c.id)} className="text-red-500 text-xs">
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleAddComment} className="flex gap-2 mt-2">
        <input
          className="border p-2 rounded flex-1"
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <button className="bg-blue-500 px-3 py-1 rounded text-white" type="submit">
          Add
        </button>
      </form>
    </div>
  );
}

export default CommentSection;
