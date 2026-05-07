import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuthStore, UserProfile } from '../store/useAuthStore';

export const useAuthObserver = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const setLoading = useAuthStore((state) => state.setLoading);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        let role: 'user' | 'admin' = 'user';
        
        // Auto-admin for the project owners
        if (firebaseUser.email === 'akashkalwar07@gmail.com' || firebaseUser.email === 'sahdevkalwar@gmail.com') {
          role = 'admin';
        }

        try {
          // Fetch user role from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            role = userData.role || role;
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          // Fallback to the role set above (e.g. auto-admin)
        }

        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email!,
          displayName: firebaseUser.displayName,
          role: role,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setLoading]);
};
