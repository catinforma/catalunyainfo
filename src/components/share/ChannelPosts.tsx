import { longDate } from "@/lib/programmatic/holidays/format";
import { WHATSAPP_CHANNEL_URL } from "@/lib/share/channel";
import type { ChannelMessage } from "@/lib/share/channel-message";

import { CopyPostButton } from "./CopyPostButton";

/**
 * Today's and tomorrow's channel posts, each in a textarea with a copy
 * button, and what to check before pasting. Shared by the private token page
 * (`/canal/<token>/`) and the CMS (`/admin/canal/`).
 */
function Post({ id, title, message, note }: { id: string; title: string; message: ChannelMessage; note?: string }) {
  return (
    <section className="mt-8" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="text-xl">
        {title} <span className="font-sans text-sm font-normal text-[var(--color-muted)]">{longDate(message.date, "ca")}</span>
      </h2>
      <textarea
        id={id}
        readOnly
        value={message.text}
        rows={message.lines.length + 3}
        className="mt-3 block w-full max-w-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-3 font-sans text-sm leading-relaxed"
        aria-label={`Missatge del canal, ${longDate(message.date, "ca")}`}
      />
      <div className="mt-3">
        <CopyPostButton targetId={id} />
      </div>
      {message.warnings.length > 0 ? (
        <ul className="ci-callout ci-callout-warning mt-4 max-w-2xl text-sm">
          {message.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      ) : null}
      <p className="mt-2 text-xs text-[var(--color-muted)]">
        {note ?? (message.notable ? "Hi ha alguna cosa destacada: l'enllaç va a la pàgina corresponent." : "Dia tranquil: l'enllaç va a una pàgina de temporada.")}
      </p>
    </section>
  );
}

type AgentPost = { text: string; source: "agent" | "fallback"; at: string } | null;

export function ChannelPosts({ today, tomorrow, liveNote, agent = null }: { today: ChannelMessage; tomorrow: ChannelMessage; liveNote: string; agent?: AgentPost }) {
  const agentLines = agent ? agent.text.split("\n") : [];
  return (
    <main className="ci-shell py-8">
      <p className="ci-label">Canal de WhatsApp</p>
      <h1 className="mt-1 text-3xl">Missatge del dia</h1>
      <p className="ci-measure mt-3 text-sm text-[var(--color-muted)]">
        Copia el text, obre el{" "}
        <a href={WHATSAPP_CHANNEL_URL} rel="noopener noreferrer" target="_blank">
          canal
        </a>{" "}
        i enganxa&apos;l. Només conté dades que el web ja mostra verificades per a aquell dia. {liveNote}
      </p>
      {agent && agent.source === "agent" ? (
        <Post
          id="post-agent"
          title="Avui · versió del dia (agent de les 00:05)"
          message={{ ...today, text: agent.text, lines: agentLines, warnings: [] }}
          note="Escrit cada nit amb els mateixos fets verificats, canviant el tema segons el dia i sense repetir els últims dies; un control automàtic comprova enllaços, xifres i repeticions. Sense preus ni embassaments: són al missatge de sota."
        />
      ) : null}
      <Post id="post-today" title={agent && agent.source === "agent" ? "Avui · versió fixa (amb dades en directe)" : "Avui"} message={today} />
      <Post id="post-tomorrow" title="Demà" message={tomorrow} />
    </main>
  );
}
