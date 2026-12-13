// Erzeugt aus jeder Tier-Grundpose (*-0.svg) den zweiten Idle-Frame (*-1.svg):
// Kopfgruppe bekommt die Transformation aus data-f1, Augen werden geschlossen.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const DIR = new URL('../public/assets/animals/', import.meta.url);

function toSecondFrame(svg) {
  const withPose = svg.replace(/data-f1="([^"]+)"/, 'transform="$1"');
  return withPose
    .replace('class="eyes-open"', 'class="eyes-open" style="display:none"')
    .replace('class="eyes-closed" style="display:none"', 'class="eyes-closed"');
}

for (const file of readdirSync(DIR).filter((f) => f.endsWith('-0.svg'))) {
  const source = readFileSync(new URL(file, DIR), 'utf8');
  if (!source.includes('data-f1=')) throw new Error(`${file}: data-f1 fehlt`);
  writeFileSync(new URL(file.replace('-0.svg', '-1.svg'), DIR), toSecondFrame(source));
  console.log(`frames: ${file} → ${file.replace('-0', '-1')}`);
}
