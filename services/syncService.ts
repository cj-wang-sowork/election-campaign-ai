
import { firestoreService } from "./firestoreService";
import { dbService } from "./dbService";

export const syncService = {
  init: () => {
    console.log("[Sync] Service initialized.");
    window.addEventListener('online', () => {
      console.log("[Sync] Connection restored. Starting auto-sync...");
      syncService.performSync();
    });
  },

  performSync: async () => {
    if (!navigator.onLine) return;

    try {
      // 1. 同步候選人資料
      const localProfile = dbService.getCandidateProfile();
      if (localProfile) {
        await firestoreService.saveCandidate(localProfile);
      }

      // 2. 同步 DNA 歷史
      const localHistory = dbService.getDNAHistory();
      for (const dna of localHistory) {
        await firestoreService.saveDNA(dna);
      }

      console.log("[Sync] All local data synced to Firestore successfully.");
      window.dispatchEvent(new CustomEvent('dataSynced', { detail: { status: 'success' } }));
    } catch (error) {
      console.error("[Sync] Sync failed:", error);
    }
  }
};
