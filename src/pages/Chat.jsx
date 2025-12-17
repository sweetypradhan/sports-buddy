// React core & hooks
import React, { useState, useEffect, useRef } from "react";

// React Router utilities
import { useParams, Link } from "react-router-dom";

// Firebase services
import { db, auth, timestamp } from "../services/firebase";

// Firestore helpers
import {
  doc,
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  setDoc,
  getDoc,
} from "firebase/firestore";

// Firebase auth hook for real-time auth state
import { useAuthState } from "react-firebase-hooks/auth";

// Component styles
import "./Chat.css";

export default function Chat() {
  /* -------------------- ROUTE & AUTH -------------------- */

  // Chat ID from URL (format: userId1_userId2)
  const { chatId } = useParams();

  // Logged-in user (real-time auth state)
  const [user] = useAuthState(auth);

  /* -------------------- STATE MANAGEMENT -------------------- */

  // All chat messages
  const [messages, setMessages] = useState([]);

  // New message input value
  const [newMessage, setNewMessage] = useState("");

  // Display name of the other user
  const [otherUserName, setOtherUserName] = useState("Buddy");

  // Ref for auto-scrolling to latest message
  const messagesEndRef = useRef(null);

  /* -------------------- ENSURE CHAT EXISTS -------------------- */

  useEffect(() => {
    if (!chatId || !user) return;

    const chatRef = doc(db, "chats", chatId);

    // Create chat document if it does not exist
    const ensureChatExists = async () => {
      const snap = await getDoc(chatRef);

      if (!snap.exists()) {
        await setDoc(chatRef, {
          participants: chatId.split("_"),
          createdAt: timestamp(),
          lastMessage: "",
        });
      }
    };

    ensureChatExists();
  }, [chatId, user]);

  /* -------------------- REAL-TIME MESSAGE LISTENER -------------------- */

  useEffect(() => {
    if (!chatId || !user) return;

    const messagesRef = collection(db, "chats", chatId, "messages");

    let q;
    try {
      // Order messages by creation time
      q = query(messagesRef, orderBy("createdAt"));
    } catch (err) {
      console.error("Query error:", err);
      return;
    }

    // Listen for real-time updates
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(msgs);
    });

    /* -------------------- LOAD OTHER USER NAME -------------------- */

    const participants = chatId.split("_");
    const otherUserId = participants.find(
      (uid) => uid !== user?.uid
    );

    if (otherUserId) {
      getDoc(doc(db, "users", otherUserId)).then((snap) => {
        if (snap.exists()) {
          setOtherUserName(snap.data().name || "Buddy");
        }
      });
    }

    // Cleanup listener on unmount
    return () => unsubscribe();
  }, [chatId, user]);

  /* -------------------- AUTO SCROLL TO LATEST MESSAGE -------------------- */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* -------------------- SEND MESSAGE -------------------- */

  const handleSendMessage = async (e) => {
    e.preventDefault();

    // Prevent sending empty messages
    if (!newMessage.trim() || !user) return;

    const messagesRef = collection(db, "chats", chatId, "messages");
    const chatRef = doc(db, "chats", chatId);
    const participants = chatId.split("_");

    try {
      // Add new message document
      await addDoc(messagesRef, {
        text: newMessage,
        senderId: user.uid,
        createdAt: timestamp(),
      });

      // Update chat metadata (last message & timestamp)
      await setDoc(
        chatRef,
        {
          participants,
          lastMessage: newMessage,
          updatedAt: timestamp(),
        },
        { merge: true }
      );

      // Clear input field
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  /* -------------------- UI RENDER -------------------- */

  return (
    <div className="chat-page-container">

      {/* Chat Header */}
      <div className="chat-header">
        <Link to="/profile" className="back-button">
          ←
        </Link>
        <h2>Chat with {otherUserName}</h2>
      </div>

      {/* Messages List */}
      <div className="messages-container">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-bubble ${
              msg.senderId === user?.uid
                ? "sent-msg"
                : "recv-msg"
            }`}
          >
            <p>{msg.text}</p>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Form */}
      <form
        onSubmit={handleSendMessage}
        className="message-form"
      >
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="message-input"
        />
        <button type="submit" className="send-button">
          ➤
        </button>
      </form>
    </div>
  );
}

