import React from 'react';

import ProjectionChoices, {
  PROJECTION_ICONS,
  PROJECTION_NAMES,
  ProjectionControl,
  useShownProjection,
} from '@features/map/maplibre/ProjectionChoices';
import TransformOptionsPopup from '@features/transforms/TransformOptionsPopup';

type Props = { projection: ProjectionControl };

const ProjectionPicker: React.FC<Props> = ({ projection }) => {
  const shown = useShownProjection(projection.drawn);
  return (
    <TransformOptionsPopup
      showLabelOnButton={false}
      ariaLabel="Projection"
      label={PROJECTION_NAMES[shown]}
      icon={PROJECTION_ICONS[shown]}
      isActive={shown !== 'flat'}
    >
      <ProjectionChoices shown={shown} projection={projection} />
    </TransformOptionsPopup>
  );
};

export default ProjectionPicker;
