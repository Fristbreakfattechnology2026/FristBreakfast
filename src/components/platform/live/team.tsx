"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MailPlus, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Choice, EmptyState, F, Modal, TextInput, toast } from "@/components/platform/kit";
import { PageHeader } from "@/components/platform/ui";
import { changeRole, inviteMember, removeMember, resendInvite } from "@/app/platform/(live)/actions";
import { ROLE_LABEL } from "@/lib/domain/logic";
import type { Role } from "@/lib/domain/types";
import { fmtWhen } from "./format";
import type { MemberRow } from "./types";

const ROLES = Object.keys(ROLE_LABEL) as Role[];
const roleOptions = ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }));
const ROLE_NOTE: Record<Role, string> = {
  super_admin: "Everything, including team access. Two step verification required.",
  management: "Operations, finance and reports. Two step verification required.",
  ops: "Schools, requests, packing and deliveries.",
  volunteer_coord: "Volunteers, activities and packing.",
  finance: "Expenses, suppliers, costs and reports.",
};

function Invite({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", role: "ops" as Role });
  const [pending, start] = useTransition();
  return (
    <Modal open onClose={onClose} title="Invite a team member" description="They'll get an email to set a password. Invitations expire after 24 hours."
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button disabled={pending} onClick={() => start(async () => {
          const res = await inviteMember(f);
          if (!res.ok) return void toast.error(res.error);
          toast.success(`Invitation sent to ${f.email}`);
          router.refresh();
          onClose();
        })}>{pending ? "Sending…" : "Send invitation"}</Button></>}>
      <div className="grid gap-4">
        <F label="Full name"><TextInput value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="off" /></F>
        <F label="Work email"><TextInput type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="off" /></F>
        <F label="Role" hint={ROLE_NOTE[f.role]}><Choice value={f.role} onChange={(v) => setF({ ...f, role: v as Role })} options={roleOptions} /></F>
      </div>
    </Modal>
  );
}

function status(m: MemberRow) {
  if (m.last_sign_in_at) return { label: "Active", cls: "bg-emerald-50 text-emerald-700", hint: `Last sign in ${fmtWhen(m.last_sign_in_at)}` };
  return { label: "Invited", cls: "bg-sun-100 text-sun-600", hint: m.invited_at ? `Invited ${fmtWhen(m.invited_at)}` : "Hasn't signed in yet" };
}

export function TeamLive({ members, me }: { members: MemberRow[]; me: string }) {
  const router = useRouter();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<MemberRow | null>(null);
  const [pending, start] = useTransition();
  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return void toast.error(res.error ?? "Failed");
      toast.success(msg);
      router.refresh();
    });

  return (
    <>
      <PageHeader title="Team & access" description="Only people you invite can sign in. Roles decide what each person can see and change." actions={<Button onClick={() => setInviting(true)}><UserPlus /> Invite</Button>} />
      {members.length === 0 ? <EmptyState title="No team members yet" /> : (
        <ul className="grid gap-2">
          {members.map((m) => {
            const s = status(m);
            return (
              <li key={m.id} className="grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-line sm:grid-cols-[1fr_14rem_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-teal-950">{m.name || m.email}{m.id === me && <span className="ml-2 text-xs font-medium text-ink-soft">(you)</span>}</p>
                  <p className="truncate text-xs text-ink-soft">{m.email}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2 py-0.5 font-bold ${s.cls}`}>{s.label}</span>
                    <span className="text-ink-soft">{s.hint}</span>
                    {m.mfa && <span className="inline-flex items-center gap-1 text-teal-700"><ShieldCheck className="size-3.5" /> Two step on</span>}
                  </div>
                </div>
                <Choice
                  value={m.role ?? ""}
                  placeholder={m.role ? undefined : "No access"}
                  onChange={(v) => v && act(() => changeRole(m.id, v), `Role changed to ${ROLE_LABEL[v as Role]}`)}
                  options={roleOptions}
                />
                <div className="flex gap-2 sm:justify-end">
                  {!m.last_sign_in_at && <Button size="sm" variant="secondary" disabled={pending} onClick={() => act(() => resendInvite(m.id), `New invitation sent to ${m.email}`)}><MailPlus /> Resend</Button>}
                  {m.id !== me && <Button size="sm" variant="ghost" disabled={pending} onClick={() => setRemoving(m)} aria-label={`Remove ${m.email}`}><Trash2 /></Button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {inviting && <Invite onClose={() => setInviting(false)} />}
      {removing && (
        <Modal open onClose={() => setRemoving(null)} title="Remove access?" description={`${removing.name || removing.email} will no longer be able to sign in. Their past actions stay in the audit log.`}
          footer={<><Button variant="secondary" onClick={() => setRemoving(null)}>Keep</Button>
            <Button disabled={pending} onClick={() => { const m = removing; setRemoving(null); act(() => removeMember(m.id), `${m.email} removed`); }}>Remove access</Button></>}>
          <p className="text-sm text-ink-soft">This deletes their login. You can invite them again later.</p>
        </Modal>
      )}
    </>
  );
}
