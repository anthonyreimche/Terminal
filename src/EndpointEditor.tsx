// Setting up an endpoint. Save checks it, asks for access to its address, and
// keeps it.

import { english, validateEndpoint, type Endpoint, type ReplyAs, type SendAs, type SendFormat, type Translate } from "./endpoints/endpoint";
import { React, api } from "./rt";

/** "name: value" lines to a map; a line without a colon or a name is an error. */
export function parsePairs(text: string, t: Translate = english): { ok: true; pairs: Record<string, string> } | { ok: false; error: string } {
  const pairs: Record<string, string> = {};
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const at = line.indexOf(":");
    const name = at > 0 ? line.slice(0, at).trim() : "";
    if (!name) return { ok: false, error: t("Line {line}: write name: value", { line: i + 1 }) };
    pairs[name] = line.slice(at + 1).trim();
  }
  return { ok: true, pairs };
}

export function formatPairs(pairs: Readonly<Record<string, string>>): string {
  return Object.entries(pairs)
    .map(([name, value]) => `${name}: ${value}`)
    .join("\n");
}

const SEND_OPTIONS: { value: SendAs; label: string }[] = [
  { value: "multipart", label: "Form upload (multipart)" },
  { value: "body", label: "Image as the whole body" },
  { value: "json-base64", label: "JSON, image as base64" },
  { value: "json-data-url", label: "JSON, image as a data URL" },
];

const REPLY_OPTIONS: { value: ReplyAs; label: string }[] = [
  { value: "image", label: "An image" },
  { value: "json", label: "JSON with the image in it" },
];

const FORMAT_OPTIONS: { value: SendFormat; label: string }[] = [
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
];

export function EndpointEditor(props: {
  record: Endpoint;
  isNew: boolean;
  onSave(record: Endpoint): Promise<void>;
  onClose(): void;
}) {
  const { Button, TextInput, NumberInput, TextArea, Select, Field, Toggle, Row, Stack, Text } = api.ui;
  const t = api.i18n.useT();
  const options = <T extends string>(list: { value: T; label: string }[]) => list.map((o) => ({ value: o.value, label: t(o.label) }));
  const [ep, setEp] = React.useState(props.record);
  const [fields, setFields] = React.useState(formatPairs(props.record.fields));
  const [headers, setHeaders] = React.useState(formatPairs(props.record.headers));
  const [errors, setErrors] = React.useState<string[]>([]);
  const [saving, setSaving] = React.useState(false);
  const patch = (p: Partial<Endpoint>) => setEp((e) => ({ ...e, ...p }));

  const save = async () => {
    const f = parsePairs(fields, t);
    const h = parsePairs(headers, t);
    const next = { ...ep, url: ep.url.trim(), fields: f.ok ? f.pairs : {}, headers: h.ok ? h.pairs : {} };
    const problems = [
      ...(f.ok ? [] : [t("Fields: {error}", { error: f.error })]),
      ...(h.ok ? [] : [t("Headers: {error}", { error: h.error })]),
      ...validateEndpoint(next, t),
    ];
    setErrors(problems);
    if (problems.length) return;
    setSaving(true);
    try {
      await props.onSave(next);
    } catch (e) {
      setErrors([e instanceof Error ? e.message : String(e)]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ height: "100%", overflow: "auto", padding: 8, boxSizing: "border-box" }}>
      <Stack gap={8}>
        <Row gap={6}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text>{ep.name}</Text>
          </div>
          <Button size="sm" variant="primary" disabled={saving} onClick={() => void save()}>
            {t("Save")}
          </Button>
          <Button size="sm" variant="ghost" onClick={props.onClose}>
            {props.isNew ? t("Discard") : t("Close")}
          </Button>
        </Row>
        <Field label={t("Address")}>
          <Row gap={6}>
            <div style={{ width: 90 }}>
              <Select
                ariaLabel={t("Method")}
                value={ep.method}
                onChange={(v) => patch({ method: v === "PUT" ? "PUT" : "POST" })}
                options={[
                  { value: "POST", label: "POST" },
                  { value: "PUT", label: "PUT" },
                ]}
              />
            </div>
            <div style={{ flex: 1 }}>
              <TextInput
                aria-label={t("Address")}
                title={t("{name} is filled from name=value when you send; {filename} is the photo's name.", {
                  name: "{{name}}",
                  filename: "{{filename}}",
                })}
                spellCheck={false}
                className="font-code"
                value={ep.url}
                onChange={(url) => patch({ url })}
              />
            </div>
          </Row>
        </Field>
        <Field label={t("Send the photo as")}>
          <Select ariaLabel={t("Send the photo as")} value={ep.send} onChange={(v) => patch({ send: v as SendAs })} options={options(SEND_OPTIONS)} />
        </Field>
        {ep.send !== "body" && (
          <Field label={ep.send === "multipart" ? t("Image field") : t("Image key")}>
            <TextInput
              aria-label={t("Image field")}
              title={ep.send === "multipart" ? undefined : t("Dots nest: input.image")}
              spellCheck={false}
              className="font-code"
              value={ep.field}
              onChange={(field) => patch({ field })}
            />
          </Field>
        )}
        <Row gap={8}>
          <Field label={t("Format")}>
            <Select ariaLabel={t("Format")} value={ep.format} onChange={(v) => patch({ format: v as SendFormat })} options={FORMAT_OPTIONS} />
          </Field>
          <Field label={t("Long edge (px)")}>
            <NumberInput aria-label={t("Long edge")} title={t("0 for the original size")} min={0} max={16384} step={256} value={ep.longEdge ?? 0} onChange={(v) => patch({ longEdge: v > 0 ? v : null })} />
          </Field>
          {ep.format === "image/jpeg" && (
            <Field label={t("Quality")}>
              <NumberInput aria-label={t("Quality")} min={0.1} max={1} step={0.01} value={ep.quality} onChange={(quality) => patch({ quality })} />
            </Field>
          )}
        </Row>
        <Field label={ep.send === "multipart" ? t("Other form fields") : ep.send === "body" ? t("Other fields (unused)") : t("Other JSON keys")}>
          <TextArea mono aria-label={t("Other fields")} title={t("One name: value a line.")} rows={3} value={fields} onChange={setFields} />
        </Field>
        <Field label={t("Key")}>
          <Stack gap={6}>
            <Toggle
              label={t("Send a key")}
              checked={ep.auth !== null}
              onChange={(on) => patch({ auth: on ? { header: "Authorization", prefix: "Bearer " } : null })}
            />
            {ep.auth && (
              <Row gap={6}>
                <TextInput
                  aria-label={t("Key header")}
                  title={t("Set the key itself with: api key {slug}", { slug: ep.slug })}
                  spellCheck={false}
                  className="font-code"
                  value={ep.auth.header}
                  onChange={(header) => patch({ auth: { ...ep.auth!, header } })}
                />
                <TextInput
                  aria-label={t("Key prefix")}
                  title={t("Set the key itself with: api key {slug}", { slug: ep.slug })}
                  spellCheck={false}
                  className="font-code"
                  value={ep.auth.prefix}
                  onChange={(prefix) => patch({ auth: { ...ep.auth!, prefix } })}
                />
              </Row>
            )}
          </Stack>
        </Field>
        <Field label={t("Other headers")}>
          <TextArea mono aria-label={t("Other headers")} title={t("One name: value a line.")} rows={2} value={headers} onChange={setHeaders} />
        </Field>
        <Field label={t("The answer is")}>
          <Select ariaLabel={t("The answer is")} value={ep.reply} onChange={(v) => patch({ reply: v as ReplyAs })} options={options(REPLY_OPTIONS)} />
        </Field>
        {ep.reply === "json" && (
          <Field label={t("Image in the JSON")}>
            <TextInput
              aria-label={t("Image path")}
              title={t("Dot path to base64, a data URL or an image address: output.0.url")}
              spellCheck={false}
              className="font-code"
              value={ep.path}
              onChange={(path) => patch({ path })}
            />
          </Field>
        )}
        {errors.length > 0 && (
          <div role="status">
            {errors.map((e) => (
              <div key={e}>
                <Text selectable tone="danger">
                  {e}
                </Text>
              </div>
            ))}
          </div>
        )}
      </Stack>
    </div>
  );
}
