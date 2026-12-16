import { ConstructionIcon } from 'lucide-react';

import PinSelector from '@features/pagination/PinSelector';
import usePageParams from '@features/params/usePageParams';
import CompareTable from '@features/table/CompareTable';

import { getEntityTypeLabelPlural } from '@entities/lib/getEntityName';

import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert';

const ViewCompare = () => {
  const { entType } = usePageParams();

  return (
    <div className="space-y-4 text-sm text-start">
      <div>
        This view allows you to compare selected {getEntityTypeLabelPlural(entType)} among common
        attributes.
      </div>
      <Alert>
        <ConstructionIcon />
        <AlertTitle>Feature in progress</AlertTitle>
        <AlertDescription>
          This feature is currently in development. Right now it only allows you to compare between
          common attributes (stored as <code>Field</code>s), but we may expand this functionality to
          include other comparisons like language overlap (or disjunction). Additionally the display
          and entity selection are clear candidates for improvement. Please give feedback via the
          form in the top-left corner of the page or post your own PRs to the repository to improve
          it.
        </AlertDescription>
      </Alert>
      <div>
        Select {getEntityTypeLabelPlural(entType)} to compare (filtered using the page filters).
        <PinSelector />
      </div>
      <CompareTable />
    </div>
  );
};

export default ViewCompare;
