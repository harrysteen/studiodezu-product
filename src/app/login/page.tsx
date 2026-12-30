import { LoginForm } from "@/components/auth/LoginForm";
import { NightShell } from "@/components/auth/NightShell";

export const metadata = { title: "Log in" };

export default function Page() {
  return (
    <NightShell>
      <LoginForm />
    </NightShell>
  );
}
