// Script Effects: the sliders of the live GLSL effects, over the open photo.

import type { Observable } from "./console/observable";
import { AMOUNT, fxStageId } from "./effects/glsl";
import { parseHeader, type ParamDecl } from "./effects/header";
import type { EffectRecord } from "./library";
import { React, api } from "./rt";
import type { ParamScope } from "./safelight";

/** The dock's title for this panel. Core's Panel drops its own header when it
 *  sits in a dock panel of the same name, so the two must match. */
export const EFFECTS_PANEL_TITLE = "Script Effects";

const decimalStep = (min: number, max: number) => 10 ** Math.floor(Math.log10((max - min) / 100));
const snapTo = (v: number, step: number, min = 0) =>
  Number((Math.round((v - min) / step) * step + min).toFixed(Math.min(100, Math.max(0, -Math.floor(Math.log10(step))))));

export function makeEffectsPanel(effects: Observable<EffectRecord[]>, isLive: (slug: string) => boolean) {
  return function EffectsPanel() {
    const all = React.useSyncExternalStore(effects.subscribe, effects.get);
    const scope = api.develop.useParamScope();
    const live = all.filter((e) => e.kind === "glsl" && isLive(e.slug));
    const { Panel } = api.components;
    const { Stack, Text } = api.ui;
    const t = api.i18n.useT();
    return (
      <Panel id={EFFECTS_PANEL_TITLE} title={t(EFFECTS_PANEL_TITLE)}>
        {live.length ? (
          <Stack gap={4}>
            {live.map((effect) => (
              <EffectControls key={effect.slug} effect={effect} scope={scope} />
            ))}
          </Stack>
        ) : (
          <Text tone="muted" title={t("Open the Terminal and type fx new <name>")}>
            {t("No live effects")}
          </Text>
        )}
      </Panel>
    );
  };
}

function EffectControls({ effect, scope }: { effect: EffectRecord; scope: ParamScope }) {
  const { Slider } = api.components;
  const { Section, NumberInput, Toggle, Row, Stack, Text } = api.ui;
  const t = api.i18n.useT();
  const header = parseHeader(effect.source, "glsl");
  const stage = fxStageId(effect.slug);
  const key = (k: string) => `${stage}.${k}`;
  // Undo's step names are stored with the edit, so they stay English.
  const commit = () => scope.commit(`Terminal: ${effect.name}`);
  const params: ParamDecl[] = header.ok ? header.params : [];
  return (
    <Section title={effect.name}>
      <Stack gap={2}>
        <Slider
          label={t("Amount")}
          value={snapTo(Number(scope.getParam(key(AMOUNT)) ?? 0), 0.01)}
          min={0}
          max={1}
          step={0.01}
          defaultValue={0}
          onChange={(v) => scope.setParams({ [key(AMOUNT)]: v })}
          onCommit={commit}
        />
        {params.map((p) => {
          const value = scope.getParam(key(p.key)) ?? p.default;
          if (p.type === "bool") {
            return (
              <Toggle
                key={p.key}
                label={p.label}
                checked={value === true}
                onChange={(on) => {
                  scope.setParams({ [key(p.key)]: on });
                  commit();
                }}
              />
            );
          }
          if (p.min === undefined || p.max === undefined) {
            return (
              <Row key={p.key} gap={6} justify="space-between">
                <Text tone="secondary">{p.label}</Text>
                <NumberInput
                  aria-label={p.label}
                  step={p.type === "int" ? 1 : 0.01}
                  value={Number(value)}
                  onChange={(v) => {
                    scope.setParams({ [key(p.key)]: p.type === "int" ? Math.round(v) : v });
                    commit();
                  }}
                />
              </Row>
            );
          }
          const step = p.type === "int" ? 1 : decimalStep(p.min, p.max);
          return (
            <Slider
              key={p.key}
              label={p.label}
              value={snapTo(Number(value), step, p.min)}
              min={p.min}
              max={p.max}
              step={step}
              defaultValue={p.default}
              onChange={(v) => scope.setParams({ [key(p.key)]: p.type === "int" ? Math.round(v) : v })}
              onCommit={commit}
            />
          );
        })}
      </Stack>
    </Section>
  );
}
