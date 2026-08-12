import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader } from "@/components/ui/card";
import { AppearanceForm } from "./appearance-form";
import { formatDate } from "@/lib/utils";

export default async function SettingsPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({ where: { id: session!.user.id } });
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

      <Card>
        <CardHeader title="Profile" />
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Name</dt>
            <dd>{user.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Role</dt>
            <dd>{user.role === "ADMIN" ? "Administrator" : "Student"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Member since</dt>
            <dd>{formatDate(user.createdAt)}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <CardHeader title="Appearance" subtitle="Choose how SBank looks on this device." />
        <AppearanceForm />
      </Card>

      <Card>
        <CardHeader title="About SBank" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          SBank is an independent educational project built for UK medical
          students. It is not affiliated with, or endorsed by, the GMC, NICE,
          or any commercial question bank provider. Content you import
          remains your own; demonstration questions are clearly labelled.
        </p>
      </Card>
    </div>
  );
}
