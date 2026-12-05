import { act } from 'react';

import { render, screen } from '@testing-library/react';

import { mountApp } from '@/composition/mountApp';
import { isAllowedMove } from '@/domain/scene/rule/isAllowedMove';
import { type StepId } from '@/domain/step/StepId';
import { SceneDialog } from '@/presentation/scene/dialog/SceneDialog';
import { idleFeedback } from '@/presentation/scene/dialog/idleFeedback';

import { globalErrorTargetFake } from '@tests/fakes/globalErrorTargetFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSteps } from '@tests/support/factories/aSteps';

import { type Studio, type Target } from './Target';
import { PRODUCTION_ID, stubNewServer } from './newServer';
import {
  alertsOnScreen,
  columnLabelsOnScreen,
  saveFromScreen,
  settle,
  violationsOnScreen,
} from './studioDom';

/** Os contêineres que as aberturas criaram: o Testing Library não os conhece, e ficariam na página. */
const mounted: Element[] = [];

/** O código novo, o do próprio `src/`. Cumpre tudo o que a bateria descreve. */
export const newTarget: Target = {
  name: 'código novo',
  knownDefects: [],
  stepAfterMove: (from, to) =>
    isAllowedMove({ steps: aSteps(), from: from as StepId, to: to as StepId }) ? to : from,
  stepOptions: (step) => {
    render(
      <SceneDialog
        steps={aSteps()}
        view={{ kind: 'editing', scene: aScene({ step: step as StepId }) }}
        feedback={idleFeedback}
        onClose={() => undefined}
        onSubmit={() => undefined}
      />,
    );
    return screen.getAllByRole('option').map((option) => option.textContent ?? '');
  },
  openStudio: async (world) => {
    const writes = stubNewServer(world);
    const container = document.body.appendChild(document.createElement('div'));
    mounted.push(container);
    window.history.pushState({}, '', `/producoes/${PRODUCTION_ID}`);
    act(() =>
      mountApp(globalErrorTargetFake(), container, {
        MODE: 'test',
        VITE_API_URL: 'http://api.test',
      }),
    );
    await settle();
    const first = world.scenes[0]?.title ?? '';
    const studio: Studio = {
      columnLabels: columnLabelsOnScreen,
      sceneTitles: () =>
        screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent ?? ''),
      alerts: alertsOnScreen,
      violations: violationsOnScreen,
      saveFirstScene: () => saveFromScreen(first, () => writes.at(-1)),
    };
    return studio;
  },
  cleanup: () => {
    mounted.splice(0).forEach((container) => container.remove());
    window.history.pushState({}, '', '/');
  },
};
