import { DetailsSectionType } from '@widgets/details/DetailsTypes';
import DrawerSection from '@widgets/details/drawer/DrawerSection';
import FullDetailsSection from '@widgets/details/full/FullDetailsSection';

import { WritingSystemAttributeFields } from './WritingSystemDetailsAttributes';
import WritingSystemDetailsConnections, {
  WritingSystemConnectionsFields,
} from './WritingSystemDetailsConnections';
import { WritingSystemData } from './WritingSystemTypes';

const WRITING_SYSTEM_DETAILS_SECTIONS: DetailsSectionType<WritingSystemData>[] = [
  {
    title: 'Attributes',
    fields: WritingSystemAttributeFields,
  },
  {
    title: 'Connections',
    fields: WritingSystemConnectionsFields,
    getContent: (ws: WritingSystemData) => <WritingSystemDetailsConnections writingSystem={ws} />,
  },
];

type Props = {
  view: 'full' | 'drawer';
  writingSystem: WritingSystemData;
};

const WritingSystemDetails = ({ writingSystem, view }: Props) => {
  return (
    <div className="flex flex-col gap-3">
      {WRITING_SYSTEM_DETAILS_SECTIONS.map((section) =>
        view === 'full' ? (
          <FullDetailsSection key={section.title} {...section} ent={writingSystem} />
        ) : (
          <DrawerSection key={section.title} {...section} ent={writingSystem} />
        ),
      )}
    </div>
  );
};

export default WritingSystemDetails;
