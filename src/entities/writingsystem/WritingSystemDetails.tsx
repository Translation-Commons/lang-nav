import React from 'react';

import WritingSystemDetailsAttributes from './WritingSystemDetailsAttributes';
import WritingSystemDetailsConnections from './WritingSystemDetailsConnections';
import { WritingSystemData } from './WritingSystemTypes';

type Props = {
  writingSystem: WritingSystemData;
};

const WritingSystemDetails: React.FC<Props> = ({ writingSystem }) => {
  return (
    <div>
      <WritingSystemDetailsAttributes writingSystem={writingSystem} />
      <WritingSystemDetailsConnections writingSystem={writingSystem} />
    </div>
  );
};
export default WritingSystemDetails;
