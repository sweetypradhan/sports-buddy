// src/services/buddyService.js

// Firestore database instance
import { db } from "./firebase";

// Firestore helpers for updating array fields
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";

/**
 * --------------------------------------------------
 * Send Buddy Request
 * --------------------------------------------------
 * 1. Adds currentUserId to the other user's
 *    `friendRequestsReceived` array
 * 2. Adds otherUserId to the current user's
 *    `friendRequestsSent` array
 *
 * This ensures both users have a synchronized
 * request state.
 */
export async function sendBuddyRequest(currentUserId, otherUserId) {
  // Update receiver's document
  await updateDoc(doc(db, "users", otherUserId), {
    friendRequestsReceived: arrayUnion(currentUserId),
  });

  // Update sender's document
  await updateDoc(doc(db, "users", currentUserId), {
    friendRequestsSent: arrayUnion(otherUserId),
  });
}

/**
 * --------------------------------------------------
 * Accept Buddy Request
 * --------------------------------------------------
 * 1. Adds each user to the other's `friends` list
 * 2. Removes the request from:
 *    - current user's `friendRequestsReceived`
 *    - other user's `friendRequestsSent`
 *
 * This finalizes the buddy connection.
 */
export async function acceptBuddyRequest(currentUserId, otherUserId) {
  // Update current user's document
  await updateDoc(doc(db, "users", currentUserId), {
    friends: arrayUnion(otherUserId),
    friendRequestsReceived: arrayRemove(otherUserId),
  });

  // Update sender's document
  await updateDoc(doc(db, "users", otherUserId), {
    friends: arrayUnion(currentUserId),
    friendRequestsSent: arrayRemove(currentUserId),
  });
}

/**
 * --------------------------------------------------
 * Reject Buddy Request
 * --------------------------------------------------
 * 1. Removes the request from:
 *    - current user's `friendRequestsReceived`
 *    - other user's `friendRequestsSent`
 *
 * No friend connection is created.
 */
export async function rejectBuddyRequest(currentUserId, otherUserId) {
  // Remove request from receiver
  await updateDoc(doc(db, "users", currentUserId), {
    friendRequestsReceived: arrayRemove(otherUserId),
  });

  // Remove request from sender
  await updateDoc(doc(db, "users", otherUserId), {
    friendRequestsSent: arrayRemove(currentUserId),
  });
}

/**
 * --------------------------------------------------
 * Remove Buddy
 * --------------------------------------------------
 * 1. Removes each user from the other's `friends` list
 * 2. Used when a user un-friends a buddy
 *
 * This keeps both users' friend lists in sync.
 */
export async function removeBuddy(currentUserId, otherUserId) {
  // Remove friend from current user
  await updateDoc(doc(db, "users", currentUserId), {
    friends: arrayRemove(otherUserId),
  });

  // Remove friend from other user
  await updateDoc(doc(db, "users", otherUserId), {
    friends: arrayRemove(currentUserId),
  });
}

