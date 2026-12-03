import type {Meta, StoryObj} from '@storybook/web-components-vite';
import {html, nothing, type TemplateResult} from 'lit';
import {ref} from 'lit/directives/ref.js';
import {sharedParameters} from './helpers.js';

import '../../components/badge/badge.js';
import '../../components/callout/callout.js';
import '../../components/indicator/indicator.js';
import '../../components/status/status.js';

import {statusFill} from '@src/constants/statuses';

/**
 * One meaning, as each layer names it: the element status that carries it,
 * and the semantic variant.
 */
type Meaning = {
  label: string;
  status: 'enabled' | 'pending' | 'expired' | 'disabled' | 'warning';
  variant: 'success' | 'info' | 'danger' | 'warning' | 'neutral';
};

const meanings: Meaning[] = [
  {label: 'On / success', status: 'enabled', variant: 'success'},
  {label: 'Pending / info', status: 'pending', variant: 'info'},
  {label: 'Expired / danger', status: 'expired', variant: 'danger'},
  {label: 'Warning', status: 'warning', variant: 'warning'},
  {label: 'Disabled / neutral', status: 'disabled', variant: 'neutral'},
];

/** Where a sample's color is read from once it renders. */
type Probe = {selector: string; property: 'backgroundColor' | 'color'};

type Column = {
  heading: string;
  note: string;
  render: (meaning: Meaning) => TemplateResult | typeof nothing;
  probe: Probe;
};

const columns: Column[] = [
  {
    heading: 'craft-status',
    note: '--c-status-* (status)',
    render: ({status}) =>
      status === 'warning'
        ? nothing
        : html`<craft-status status="${status}"></craft-status>`,
    probe: {selector: '.indicator', property: 'backgroundColor'},
  },
  {
    heading: 'Element dot',
    note: 'craft-indicator, fill = statusFill(status)',
    render: ({status}) =>
      html`<craft-indicator
        fill="${statusFill(status) ?? 'gray'}"
      ></craft-indicator>`,
    probe: {selector: '.indicator', property: 'backgroundColor'},
  },
  {
    heading: 'Variant dot',
    note: 'craft-indicator, fill = variant',
    render: ({variant}) =>
      html`<craft-indicator fill="${variant}"></craft-indicator>`,
    probe: {selector: '.indicator', property: 'backgroundColor'},
  },
  {
    heading: 'Element badge',
    note: 'craft-badge, fill = statusFill(status)',
    render: ({status}) =>
      html`<craft-badge fill="${statusFill(status) ?? 'gray'}"
        >${status}</craft-badge
      >`,
    probe: {selector: '[part="badge"]', property: 'backgroundColor'},
  },
  {
    heading: 'Variant badge',
    note: 'craft-badge, fill = variant',
    render: ({variant}) =>
      html`<craft-badge fill="${variant}">${variant}</craft-badge>`,
    probe: {selector: '[part="badge"]', property: 'backgroundColor'},
  },
  {
    heading: 'Callout solid',
    note: 'craft-callout appearance="solid"',
    render: ({variant}) =>
      html`<craft-callout variant="${variant}" appearance="solid"
        >${variant}</craft-callout
      >`,
    probe: {selector: '[part="base"]', property: 'backgroundColor'},
  },
  {
    heading: 'Callout fill',
    note: 'craft-callout appearance="fill"',
    render: ({variant}) =>
      html`<craft-callout variant="${variant}" appearance="fill"
        >${variant}</craft-callout
      >`,
    probe: {selector: '[part="base"]', property: 'backgroundColor'},
  },
  {
    heading: 'Static',
    note: '--c-color-static-<variant>-fill',
    render: ({variant}) =>
      html`<span
        class="swatch"
        style="background-color: var(--c-color-static-${variant}-fill)"
      ></span>`,
    probe: {selector: '', property: 'backgroundColor'},
  },
];

/** Any CSS color, flattened to hex through a canvas. */
function toHex(color: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', {willReadFrequently: true})!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
  if (a === 0) {
    return 'transparent';
  }
  return `#${[r, g, b].map((n) => n!.toString(16).padStart(2, '0')).join('')}`;
}

/** Writes each sample's computed color under it, once its component renders. */
async function labelColors(root: HTMLElement) {
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const cells = root.querySelectorAll<HTMLElement>('[data-probe]');
  for (const cell of cells) {
    const sample = cell.querySelector<HTMLElement>('.sample > *');
    const output = cell.querySelector<HTMLElement>('.hex')!;
    if (!sample) {
      output.textContent = '—';
      continue;
    }
    await (sample as HTMLElement & {updateComplete?: Promise<unknown>})
      .updateComplete;
    const {selector, property} = JSON.parse(cell.dataset.probe!) as Probe;
    const target = selector
      ? sample.shadowRoot?.querySelector<HTMLElement>(selector)
      : sample;
    output.textContent = target
      ? toHex(getComputedStyle(target)[property])
      : '?';
  }
}

const watched = new WeakSet<Element>();

/**
 * Labels the table once it's in the page, and again whenever the theme
 * changes. A ref rather than a play function, so it runs on the docs page too.
 */
function watchColors(element?: Element) {
  if (!(element instanceof HTMLElement) || watched.has(element)) {
    return;
  }
  watched.add(element);
  void labelColors(element);
  // The theme decorator sets data-theme after the first render.
  const observer = new MutationObserver(() => {
    if (!element.isConnected) {
      observer.disconnect();
      return;
    }
    void labelColors(element);
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

const table = () => html`
  <style>
    .audit th,
    .audit td {
      padding: 0.5rem 0.75rem;
      text-align: start;
      vertical-align: top;
    }
    .audit th small {
      display: block;
      font-weight: 400;
    }
    .audit .hex {
      display: block;
      font-family: var(--c-font-mono, monospace);
      font-size: 0.75rem;
      margin-block-start: 0.25rem;
    }
    .audit .swatch {
      display: inline-block;
      width: 2rem;
      height: 1rem;
      border-radius: 3px;
    }
  </style>
  <table class="audit">
    <thead>
      <tr>
        <th>Meaning<small>status / variant</small></th>
        ${columns.map(
          (column) =>
            html`<th>${column.heading}<small>${column.note}</small></th>`
        )}
      </tr>
    </thead>
    <tbody>
      ${meanings.map(
        (meaning) => html`
          <tr>
            <th>
              ${meaning.label}
              <small>${meaning.status} / ${meaning.variant}</small>
            </th>
            ${columns.map(
              (column) => html`
                <td data-probe="${JSON.stringify(column.probe)}">
                  <span class="sample">${column.render(meaning)}</span>
                  <span class="hex"></span>
                </td>
              `
            )}
          </tr>
        `
      )}
    </tbody>
  </table>
`;

const meta: Meta = {
  title: 'Tokens/Semantic Color Audit',
  parameters: sharedParameters,
};

export default meta;
type Story = StoryObj;

/**
 * Each meaning drawn by every component that draws it, with the color each
 * one computes to in the current theme.
 */
export const ByMeaning: Story = {
  name: 'By meaning',
  render: () => html`<div class="stage" ${ref(watchColors)}>${table()}</div>`,
};
