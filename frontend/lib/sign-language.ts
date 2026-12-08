import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type SignLanguage = "asl" | "lsf";

export const SIGN_LANGUAGES: Record<SignLanguage, { short: string; name: string; spoken: string; flagless: string }> = {
  asl: { short: "ASL", name: "american sign language", spoken: "english", flagless: "en" },
  lsf: { short: "LSF", name: "langue des signes française", spoken: "français", flagless: "fr" },
};

type State = {
  lang: SignLanguage;
  setLang: (lang: SignLanguage) => void;
};

// the server always renders asl; the saved choice is read after the page
// has hydrated (see Providers), so the first paint never disagrees
export const useSignLanguage = create<State>()(
  persist(
    (set) => ({
      lang: "asl",
      setLang: (lang) => set({ lang }),
    }),
    {
      name: "highfive-sign-language",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

/** for plain functions that can't use hooks */
export function currentLanguage(): SignLanguage {
  return useSignLanguage.getState().lang;
}
