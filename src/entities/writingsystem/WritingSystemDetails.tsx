import DetailsBlock from '@widgets/details/DetailsBlock';
import DrawerSection from '@widgets/details/drawer/DrawerSection';
import FullDetailsSection from '@widgets/details/full/FullDetailsSection';

import WritingSystemDetailsAttributes from './WritingSystemDetailsAttributes';
import WritingSystemDetailsConnections from './WritingSystemDetailsConnections';
import { WritingSystemData } from './WritingSystemTypes';

const WRITING_SYSTEM_DETAILS_SECTIONS: DetailsBlock<WritingSystemData>[] = [
  {
    title: 'Attributes',
    content: (ws: WritingSystemData) => <WritingSystemDetailsAttributes writingSystem={ws} />,
  },
  {
    title: 'Connections',
    content: (ws: WritingSystemData) => <WritingSystemDetailsConnections writingSystem={ws} />,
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
