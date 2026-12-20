"use client";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";

export async function syncLocalToCloud(uid: string) {
  if (!isFirebaseConfigured || !db || typeof window === "undefined") return;
  try {
    const payload = {
      isPro: localStorage.getItem("ht_is_pro") === "true",
      favorites: JSON.parse(localStorage.getItem("ht_favorites") || "[]"),
      dailySales: localStorage.getItem("ht_work_daily_sales") || "",
      savings: localStorage.getItem("ht_work_savings") || "",
      updatedAt: Date.now(),
    };
    await setDoc(doc(db, "user_data", uid), payload, { merge: true });
  } catch (e) {
    console.warn("Cloud sync skipped:", e);
  }
}

export async function restoreCloudToLocal(uid: string) {
  if (!isFirebaseConfigured || !db || typeof window === "undefined") return;
  try {
    const snap = await getDoc(doc(db, "user_data", uid));
    if (!snap.exists()) {
      await syncLocalToCloud(uid);
      return;
    }
    const data = snap.data();
    if (data.isPro) localStorage.setItem("ht_is_pro", "true");
    if (Array.isArray(data.favorites) && data.favorites.length) {
      localStorage.setItem("ht_favorites", JSON.stringify(data.favorites));
    }
    if (data.dailySales && !localStorage.getItem("ht_work_daily_sales")) {
      localStorage.setItem("ht_work_daily_sales", String(data.dailySales));
    }
    if (data.savings && !localStorage.getItem("ht_work_savings")) {
      localStorage.setItem("ht_work_savings", String(data.savings));
    }
    window.dispatchEvent(new Event("ht-usage-updated"));
  } catch (e) {
    console.warn("Cloud restore skipped:", e);
  }
}