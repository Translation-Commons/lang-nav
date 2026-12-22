import { ROBINSON_CENTRAL_LONGITUDE } from '@features/map/maplibre/projection/robinsonDefinition';

let registration: Promise<boolean> | undefined;

// Robinson's code and worker handler download only once a map is drawn in it. Every map shares
// one registration; a failure isn't kept, so choosing Robinson again tries again.
export function loadRobinsonProjection(): Promise<boolean> {
  registration ??= import('@features/map/maplibre/projection/registerRobinsonProjection')
    .then(({ registerRobinsonProjection }) =>
      registerRobinsonProjection(ROBINSON_CENTRAL_LONGITUDE),
    )
    .catch((error: unknown) => {
      console.warn('[map]', 'Robinson projection could not load, maps draw flat instead', error);
      return false;
    })
    .then((isRegistered) => {
      if (!isRegistered) registration = undefined;
      return isRegistered;
    });
  return registration;
}
