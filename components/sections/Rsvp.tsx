"use client";

import { useState, type FormEvent } from "react";

import { useGuest } from "@/components/experience/GuestProvider";
import { Button } from "@/components/ui/Button";
import { Caption, Heading, Script, SectionHead } from "@/components/ui/Heading";
import { Choice, Field, FieldLabel } from "@/components/ui/Field";
import { Reveal } from "@/components/ui/Reveal";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { busStops, rsvp } from "@/content/client";

type Status = "idle" | "sending" | "sent" | "error";
type Party = "solo" | "family";
type Transport = "" | "self" | "bus";

/**
 * Form RSVP — BESPOKE cho Johnny & Katalie.
 *
 * Câu hỏi theo thiệp gốc: tham dự không → đi một mình hay cả gia đình → số
 * người lớn / trẻ em → tên những người đi cùng → tự đi hay đi xe buýt → điểm
 * đón xe → lời chúc.
 *
 * Dữ liệu đi thẳng tới Glow RSVP Hub theo hợp đồng trong skill glow-rsvp:
 * POST `text/plain;charset=utf-8`, body là MỘT object phẳng `client` + field.
 * Thứ tự key trong `values` là thứ tự cột trong Sheet.
 *
 * Thêm hay đổi tên field ở đây thì phải chạy lại:
 *   ~/glow-tools/glow-rsvp.sh fields johnnykatalie --fields "key=Nhãn;…"
 */
export function Rsvp() {
  const { guest } = useGuest();
  const [status, setStatus] = useState<Status>("idle");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [party, setParty] = useState<Party>("solo");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [transport, setTransport] = useState<Transport>("");
  const [stop, setStop] = useState("");
  const [lastAttending, setLastAttending] = useState<"yes" | "no">("yes");

  const personalized = rsvp.mode === "personalized";
  const fields = rsvp.fields;
  const going = attending === "yes";
  const family = going && party === "family";
  /** Số ô tên cần hỏi thêm — trừ chính người điền form. */
  const others = family ? Math.max(0, adults + children - 1) : 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    const guestNames = Array.from({ length: others }, (_, i) =>
      String(data.get(`guest-${i}`) ?? "").trim(),
    ).filter(Boolean);
    const stopName = busStops.find((s) => s.id === stop)?.name ?? "";

    const values: Record<string, string | number> = {
      name: guest?.name ?? String(data.get("name") ?? "").trim(),
      attending,
    };
    if (going) {
      values.party = party === "family" ? fields.party.family : fields.party.solo;
      values.adults = family ? adults : 1;
      values.children = family ? children : 0;
      values.guestNames = guestNames.join("; ");
      values.transport = transport === "bus" ? "Bus" : "Own transport";
      if (transport === "bus") values.busStop = stopName;
    }
    values.message = String(data.get("message") ?? "").trim();

    if (personalized && guest?.slug) values.slug = guest.slug;

    // Không gửi key rỗng — cột trống trong Sheet là rác.
    for (const [key, value] of Object.entries(values)) {
      if (value === "") delete values[key];
    }

    setStatus("sending");
    setLastAttending(attending);

    if (!rsvp.endpoint || !rsvp.client) {
      console.info("[rsvp] hub not connected, would send:", values);
      setStatus("sent");
      return;
    }

    try {
      const res = await fetch(rsvp.endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ client: rsvp.client, ...values }),
      });
      const payload = (await res.json()) as { ok?: boolean };
      setStatus(payload?.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  const range = (from: number, to: number) =>
    Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

  return (
    <SectionWrapper section="rsvp" width="prose" labelledBy="rsvp-title">
      <SectionHead
        eyebrow={rsvp.eyebrow}
        title={personalized && guest ? `${rsvp.greeting} ${guest.name}` : rsvp.title}
        titleId="rsvp-title"
        intro={rsvp.note}
      />

      <Reveal>
        {status === "sent" ? (
          <div role="status" className="flex flex-col items-center gap-stack text-center">
            <Heading level="h3">{rsvp.successTitle}</Heading>
            <Script>{lastAttending === "yes" ? rsvp.successYes : rsvp.successNote}</Script>
            <Button variant="outline" onClick={() => setStatus("idle")}>
              {rsvp.editAnswer}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-block">
            {personalized && guest ? null : (
              <Field label={fields.name.label} htmlFor="rsvp-name">
                <input
                  id="rsvp-name"
                  name="name"
                  required
                  autoComplete="name"
                  maxLength={80}
                  placeholder={fields.name.placeholder}
                  className="field-input"
                />
              </Field>
            )}

            <fieldset className="flex flex-col gap-tight">
              <FieldLabel as="legend">{fields.attending.label}</FieldLabel>
              <Choice name="attending" value="yes" checked={going} onChange={() => setAttending("yes")}>
                {fields.attending.yes}
              </Choice>
              <Choice name="attending" value="no" checked={!going} onChange={() => setAttending("no")}>
                {fields.attending.no}
              </Choice>
            </fieldset>

            {going ? (
              <>
                <fieldset className="flex flex-col gap-tight">
                  <FieldLabel as="legend">{fields.party.label}</FieldLabel>
                  <Choice name="party" value="solo" checked={party === "solo"} onChange={() => setParty("solo")}>
                    {fields.party.solo}
                  </Choice>
                  <Choice
                    name="party"
                    value="family"
                    checked={party === "family"}
                    onChange={() => setParty("family")}
                  >
                    {fields.party.family}
                  </Choice>
                </fieldset>

                {family ? (
                  <fieldset className="flex flex-col gap-stack">
                    <div className="flex flex-col gap-tight">
                      <FieldLabel as="legend">{fields.count.label}</FieldLabel>
                      <Caption>{fields.count.hint}</Caption>
                    </div>
                    <div className="grid grid-cols-2 gap-stack">
                      <Field label={fields.count.adults} htmlFor="rsvp-adults">
                        <select
                          id="rsvp-adults"
                          value={adults}
                          onChange={(e) => setAdults(Number(e.target.value))}
                          className="field-input"
                        >
                          {range(1, fields.count.max).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label={fields.count.children} htmlFor="rsvp-children">
                        <select
                          id="rsvp-children"
                          value={children}
                          onChange={(e) => setChildren(Number(e.target.value))}
                          className="field-input"
                        >
                          {range(0, fields.count.max).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  </fieldset>
                ) : null}

                {others > 0 ? (
                  <fieldset className="flex flex-col gap-tight">
                    <FieldLabel as="legend">{fields.guestNames.label}</FieldLabel>
                    <Caption>{fields.guestNames.hint}</Caption>
                    {range(0, others - 1).map((i) => (
                      <input
                        key={i}
                        name={`guest-${i}`}
                        required
                        maxLength={80}
                        aria-label={`${fields.guestNames.placeholder} ${i + 2}`}
                        placeholder={`${fields.guestNames.placeholder} ${i + 2}`}
                        className="field-input"
                      />
                    ))}
                  </fieldset>
                ) : null}

                <fieldset className="flex flex-col gap-tight">
                  <FieldLabel as="legend">{fields.transport.label}</FieldLabel>
                  <Choice
                    name="transport"
                    value="self"
                    required
                    checked={transport === "self"}
                    onChange={() => setTransport("self")}
                  >
                    {fields.transport.self}
                  </Choice>
                  <Choice
                    name="transport"
                    value="bus"
                    required
                    checked={transport === "bus"}
                    onChange={() => setTransport("bus")}
                  >
                    {fields.transport.bus}
                  </Choice>
                  <Caption>{fields.transport.hint}</Caption>
                </fieldset>

                {transport === "bus" ? (
                  <fieldset className="flex flex-col gap-tight">
                    <FieldLabel as="legend">{fields.busStop.label}</FieldLabel>
                    {busStops.map((s) => (
                      <div key={s.id} className="flex flex-col">
                        <Choice
                          name="busStop"
                          value={s.id}
                          required
                          checked={stop === s.id}
                          onChange={() => setStop(s.id)}
                        >
                          <span className="flex flex-col">
                            <span>{s.name}</span>
                            <span className="text-tone-muted">
                              {s.address} · {s.parking}
                            </span>
                          </span>
                        </Choice>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex min-h-tap items-center self-start text-small text-tone-accent underline underline-offset-4"
                        >
                          {fields.busStop.directions} — {s.name}
                        </a>
                      </div>
                    ))}
                    <Caption>{fields.busStop.hint}</Caption>
                  </fieldset>
                ) : null}
              </>
            ) : null}

            <Field label={fields.message.label} htmlFor="rsvp-message">
              <textarea
                id="rsvp-message"
                name="message"
                maxLength={600}
                placeholder={fields.message.placeholder}
                className="field-input"
              />
            </Field>

            <div className="flex flex-col items-center gap-stack">
              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? rsvp.sending : rsvp.submit}
              </Button>
              {rsvp.deadline ? <Caption>{rsvp.deadline}</Caption> : null}
              {status === "error" ? (
                <p role="alert" className="text-small text-tone-accent">
                  {rsvp.errorNote}
                </p>
              ) : null}
            </div>
          </form>
        )}
      </Reveal>
    </SectionWrapper>
  );
}
