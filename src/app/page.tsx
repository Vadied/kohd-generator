import { KohdGenerator } from "@/components/KohdGenerator";
import { LocaleProvider } from "@/locales/context";

export default function Home() {
  return (
    <div className="min-h-full flex-1 bg-zinc-50 dark:bg-zinc-950">
      <LocaleProvider>
        <KohdGenerator />
      </LocaleProvider>
    </div>
  );
}
