import PopulationFocus from '@entities/types/PopulationFocus';

import Field from './Field';

function getFieldForPopulationFocus(focus: PopulationFocus): Field {
  switch (focus) {
    case PopulationFocus.Speaking:
      return Field.PopulationSpeaking;
    case PopulationFocus.Writing:
      return Field.PopulationWriting;
    case PopulationFocus.Overall:
      return Field.Population;
  }
}

export function getPopulationFocusForField(
  field: Field,
  defaultFocus: PopulationFocus = PopulationFocus.Overall,
): PopulationFocus {
  switch (field) {
    case Field.PopulationSpeaking:
      return PopulationFocus.Speaking;
    case Field.PopulationWriting:
      return PopulationFocus.Writing;
    case Field.Population:
      return PopulationFocus.Overall;
  }
  return defaultFocus;
}

export default getFieldForPopulationFocus;
