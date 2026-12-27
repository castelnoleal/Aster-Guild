// Imported first: keep the preview out of DevLabs' existing settings, secrets and floors.
import { app } from 'electron';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const isolated = join(app.getPath('appData'), 'Aster Guild Preview');
mkdirSync(isolated, { recursive: true, mode: 0o700 });
app.setPath('userData', isolated);
